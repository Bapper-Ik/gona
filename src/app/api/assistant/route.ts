import { createAmazonBedrock } from '@ai-sdk/amazon-bedrock'
import { fromNodeProviderChain } from '@aws-sdk/credential-providers'
import { generateText, type ModelMessage } from 'ai'
import {
  ASSISTANT_LIMITS, RATE_LIMITS, answerIsGrounded, buildInstructions, createRateLimiter,
  localAnswer, parseAssistantRequest, summarizePlan,
} from '../../../assistant-core'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const ipLimiter = createRateLimiter({ limit: RATE_LIMITS.perIp, windowMs: RATE_LIMITS.windowMs })
const globalLimiter = createRateLimiter({ limit: RATE_LIMITS.global, windowMs: RATE_LIMITS.windowMs })

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(body, {
    status,
    headers: { 'cache-control': 'no-store', ...headers },
  })

function clientKey(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return (forwarded || request.headers.get('x-real-ip') || 'unknown').slice(0, 64)
}

function sameOrigin(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return false
  const origin = request.headers.get('origin')
  if (!origin) return true
  const host = (request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? new URL(request.url).host)
    .split(',')[0].trim()
  try {
    const protocol = request.headers.get('x-forwarded-proto')?.split(',')[0].trim() ?? new URL(request.url).protocol.slice(0,-1)
    return new URL(origin).origin === `${protocol}://${host}`
  } catch {
    return false
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: 'Cross-origin requests are not allowed.' }, 403)
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return json({error:'Send a JSON request.'},415)
  }

  const ip = clientKey(request)
  const byIp = ipLimiter.check(ip)
  if (!byIp.allowed) {
    return json(
      { error: 'Too many questions from this connection. Wait a few minutes and try again.' },
      429,
      { 'retry-after': String(Math.ceil(byIp.retryAfterMs / 1000)) },
    )
  }
  const overall = globalLimiter.check('global')
  if (!overall.allowed) {
    return json(
      { error: 'The assistant is busy right now. Try again in a few minutes.' },
      429,
      { 'retry-after': String(Math.ceil(overall.retryAfterMs / 1000)) },
    )
  }

  const length = Number(request.headers.get('content-length') ?? 0)
  if (Number.isFinite(length) && length > ASSISTANT_LIMITS.maxBodyChars) {
    return json({ error: 'Request is too large.' }, 413)
  }
  let body: unknown
  try {
    const reader = request.body?.getReader()
    if (!reader) return json({error:'Send a JSON request.'},400)
    const decoder = new TextDecoder('utf-8',{fatal:true})
    let bytes = 0
    let raw = ''
    while (true) {
      const {done,value} = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > ASSISTANT_LIMITS.maxBodyChars) {
        await reader.cancel()
        return json({error:'Request is too large.'},413)
      }
      raw += decoder.decode(value,{stream:true})
    }
    raw += decoder.decode()
    body = JSON.parse(raw)
  } catch {
    return json({ error: 'Send a JSON request.' }, 400)
  }

  const parsed = parseAssistantRequest(body)
  if (!parsed.ok) return json({ error: parsed.error }, 400)
  const { question, history, plan } = parsed.value
  const briefing = summarizePlan(plan,parsed.value.season)

  const fallback = (notice: string) =>
    json({ answer: localAnswer(question, plan), source: 'local', notice })

  const region = process.env.BEDROCK_REGION ?? process.env.AWS_REGION
  const modelId = process.env.BEDROCK_MODEL_ID ?? process.env.AI_MODEL_ID
  if (!region || !modelId) {
    return fallback('The AI model is not configured in this environment, so this answer comes from Gona’s local guide.')
  }

  try {
    const bedrock = createAmazonBedrock({
      region,
      credentialProvider: fromNodeProviderChain(),
    })
    const messages: ModelMessage[] = [
      ...history.map(turn => ({ role: turn.role, content: turn.content })),
      { role: 'user', content: question },
    ]
    const { text } = await generateText({
      model: bedrock(modelId),
      instructions: buildInstructions(briefing),
      messages,
      maxRetries: 0,
      maxOutputTokens: ASSISTANT_LIMITS.maxOutputTokens,
      temperature: 0.1,
      abortSignal: AbortSignal.timeout(20_000),
    })
    const answer = text.trim()
    if (!answer) {
      return fallback('The AI model returned an empty answer, so this answer comes from Gona’s local guide.')
    }
    if (!answerIsGrounded(answer, briefing)) {
      console.warn('Assistant model answer failed numeric grounding; using local guide.')
      return fallback('The AI answer could not be matched to your plan figures, so Gona’s local guide answered instead.')
    }
    return json({ answer, source: 'bedrock' })
  } catch (error) {
    console.error('Assistant model call failed:', error instanceof Error ? error.name : 'Unknown error')
    return fallback('The AI model is unavailable right now, so this answer comes from Gona’s local guide.')
  }
}
