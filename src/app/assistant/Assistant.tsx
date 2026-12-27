'use client'

import { useLanguage } from '../language'
import { HausaGuide } from './HausaGuide'
import { useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import Link from 'next/link'
import {
  ArrowRight, Bot, ChartNoAxesCombined, ClipboardList, LoaderCircle, RotateCcw, Send,
  ShieldCheck, Sparkles, TriangleAlert, UserRound,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  ASSISTANT_LIMITS, SUGGESTED_QUESTIONS, assistantPlan, recentHistory, localAnswer, summarizePlan, type AssistantTurn,
} from '../../assistant-core'
import { useSeason } from '../Shell'

type DisplayTurn = AssistantTurn & { source?: 'bedrock' | 'local'; notice?: string }
type ChatResponse = {
  answer?: string
  source?: 'bedrock' | 'local'
  notice?: string
  error?: string
}

const money = (value: number) => `${value < 0 ? '−' : ''}₦${Math.abs(Math.round(value)).toLocaleString('en-NG')}`
const area = (value: number) => `${Number(value.toFixed(4))} ha`

export default function Assistant() {
  const { t,hausa } = useLanguage()
  const { plan, farm, ready, cycle } = useSeason()
  const [turns, setTurns] = useState<DisplayTurn[]>([])
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const logEnd = useRef<HTMLDivElement>(null)

  const briefing = useMemo(() => summarizePlan(plan), [plan])
  const greeting = useMemo(() => localAnswer('help', plan), [plan])
  const activeName = [farm?.name || t("Personal plan","Tsarina"),cycle.label].filter(Boolean).join(' · ')

  async function ask(text: string) {
    const trimmed = text.replace(/\s+/g, ' ').trim()
    if (!trimmed || loading || !ready || !briefing.valid) return
    if (trimmed.length < 2) {
      setError('Ask a question of at least 2 characters.')
      return
    }
    if (trimmed.length > ASSISTANT_LIMITS.maxQuestion) {
      setError(`Keep the question to ${ASSISTANT_LIMITS.maxQuestion} characters or fewer.`)
      return
    }
    const history = recentHistory(turns)
    setTurns(previous => [...previous, { role: 'user', content: trimmed }])
    setQuestion('')
    setError('')
    if (!navigator.onLine) {
      setTurns(previous=>[...previous,{role:'assistant',content:localAnswer(trimmed,plan),source:'local'}])
      return
    }
    setLoading(true)
    let reachedServer = false
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 25_000)
      let response: Response
      try {
        response = await fetch('/api/assistant/', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ question: trimmed, history, season: cycle.label, plan: assistantPlan(plan) }),
          signal: controller.signal,
        })
        reachedServer = true
      } finally {
        clearTimeout(timer)
      }
      const data = await response.json().catch(() => null) as ChatResponse | null
      if (!response.ok) {
        setQuestion(trimmed)
        throw new Error(data?.error || 'The assistant could not answer that right now.')
      }
      if (!data?.answer) {
        setQuestion(trimmed)
        throw new Error('The assistant returned an empty response.')
      }
      setTurns(previous => [...previous, {
        role: 'assistant',
        content: data.answer!,
        source: data.source === 'bedrock' ? 'bedrock' : 'local',
        notice: data.notice,
      }])
    } catch (caught) {
      if (!reachedServer) {
        setTurns(previous => [...previous, {
          role: 'assistant',
          content: localAnswer(trimmed, plan),
          source: 'local',
          notice: 'Could not reach the server, so Gona’s local guide answered in your browser.',
        }])
      } else {
        setTurns(previous => previous.slice(0,-1))
        const message = caught instanceof Error && caught.name === 'AbortError'
          ? 'The request timed out. Try again in a moment.'
          : caught instanceof Error ? caught.message : 'The assistant could not answer that right now.'
        setError(message)
      }
    } finally {
      setLoading(false)
      requestAnimationFrame(() => logEnd.current?.scrollIntoView({ block: 'nearest' }))
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    void ask(question)
  }

  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      void ask(question)
    }
  }

  const greetingTurn: DisplayTurn = { role: 'assistant', content: greeting }
  const visible = [greetingTurn, ...turns]

  if (hausa) return <HausaGuide/>
  return <>
    <div className="heading">
      <div>
        <h1>{t("Season assistant","Mai taimakon noma")}</h1>
        <p>Ask about the numbers already in your plan. Answers explain your inputs and Gona’s compiled historical data — never live prices or forecasts.</p>
      </div>
      <Button asChild variant="outline"><Link href="/markets/"><ChartNoAxesCombined/> Market data</Link></Button>
    </div>

    <div className="grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
      <Card className="panel">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2><Sparkles/> Ask about your plan</h2>
          {turns.length > 0 && <Button variant="ghost" onClick={() => { setTurns([]); setError('') }} disabled={loading}><RotateCcw/> Clear chat</Button>}
        </div>
        <p className="text-xs text-muted-foreground">Answers use the plan snapshot shown beside the chat when you ask. If you edit the plan, later answers use the new numbers.</p>

        <div role="log" aria-live="polite" aria-label="Assistant conversation" className="mt-5 space-y-4">
          {visible.map((turn, index) => {
            const isUser = turn.role === 'user'
            return <article key={isUser ? `turn-${index}` : `answer-${index}`} className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
              <div className={`grid size-9 shrink-0 place-items-center rounded-xl ${isUser ? 'bg-forest text-white' : 'bg-secondary text-primary'}`} aria-hidden="true">
                {isUser ? <UserRound className="size-5"/> : <Bot className="size-5"/>}
              </div>
              <div className={`min-w-0 max-w-[88%] rounded-2xl px-4 py-3 text-sm ${isUser ? 'bg-forest text-white' : 'border bg-background'}`}>
                <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className={isUser ? 'text-emerald-100' : 'text-primary'}>{isUser ? 'You' : 'Gona'}</span>
                  {!isUser && turn.source && <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] tracking-wide text-primary">
                    {turn.source === 'bedrock' ? 'Amazon Bedrock' : 'Local guide'}
                  </span>}
                </div>
                <p className={`whitespace-pre-wrap wrap-anywhere ${isUser ? 'text-white' : ''}`}>{turn.content}</p>
                {turn.notice && <p className="mt-2 border-t pt-2 text-xs text-muted-foreground">{turn.notice}</p>}
              </div>
            </article>
          })}
          {loading && <div role="status" className="flex items-center gap-3 text-sm text-muted-foreground">
            <LoaderCircle className="size-5 animate-spin text-primary" aria-hidden="true"/> Checking your plan snapshot…
          </div>}
          <div ref={logEnd}/>
        </div>

        {error && <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true"/>{error}
        </p>}

        <div className="mt-5 flex flex-wrap gap-2">
          {SUGGESTED_QUESTIONS.map(suggestion =>
            <button key={suggestion} type="button" disabled={loading || !ready || !briefing.valid} onClick={() => void ask(suggestion)}
              className="rounded-full border bg-background px-3 py-1.5 text-left text-xs font-semibold hover:bg-accent disabled:opacity-50">
              {suggestion}
            </button>)}
        </div>

        <form onSubmit={submit} className="mt-4 rounded-2xl border bg-background p-3 focus-within:ring-2 focus-within:ring-ring">
          <label htmlFor="assistant-question" className="sr-only">Ask about your plan</label>
          <textarea id="assistant-question" rows={2} maxLength={ASSISTANT_LIMITS.maxQuestion} value={question}
            onChange={event => setQuestion(event.target.value)} onKeyDown={keyDown}
            placeholder="e.g. What is my break-even offer per bag?"
            className="w-full resize-y bg-transparent text-sm outline-none placeholder:text-muted-foreground"/>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">{question.length}/{ASSISTANT_LIMITS.maxQuestion} · Enter to send, Shift+Enter for a new line</span>
            <Button type="submit" disabled={loading || !ready || !briefing.valid || question.trim().length < 2}>
              {loading ? <LoaderCircle className="animate-spin"/> : <Send/>} Ask
            </Button>
          </div>
        </form>
        <p className="mt-3 text-xs text-muted-foreground">
          Only this question, up to {ASSISTANT_LIMITS.maxHistory} recent messages and your current plan snapshot are sent. Chat is kept in this tab and is not saved.
        </p>
      </Card>

      <div className="space-y-4">
        <Card className="panel">
          <h2><ClipboardList/> What the assistant sees</h2>
          {!ready ? <p role="status" className="text-sm">{t("Loading your season…","Ana buɗe kakarka…")}</p> : briefing.valid ? <>
            <p className="text-xs text-muted-foreground">{activeName} · {briefing.active.length} active crop{briefing.active.length === 1 ? '' : 's'} · {area(briefing.area)}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl bg-secondary p-3">
                <span className="block text-xs text-muted-foreground">Usable budget</span>
                <b>{money(briefing.budget)}</b>
              </div>
              <div className="rounded-xl bg-secondary p-3">
                <span className="block text-xs text-muted-foreground">Selected base margin</span>
                <b className={briefing.selectedRow!.margin < 0 ? 'text-destructive' : ''}>{money(briefing.selectedRow!.margin)}</b>
              </div>
              <div className="rounded-xl bg-secondary p-3">
                <span className="block text-xs text-muted-foreground">{t("Scenario margin","Ragowa bayan canji")}</span>
                <b className={briefing.selectedRow!.stressed < 0 ? 'text-destructive' : ''}>{money(briefing.selectedRow!.stressed)}</b>
              </div>
              <div className="rounded-xl bg-secondary p-3">
                <span className="block text-xs text-muted-foreground">{t("Extra cash needed","Ƙarin kuɗin da ake buƙata")}</span>
                <b className={briefing.selectedRow!.gap > 0 ? 'text-amber-800' : ''}>{money(briefing.selectedRow!.gap)}</b>
              </div>
            </div>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Selected split</dt><dd className="text-right font-semibold">{briefing.selectedRow!.label}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Affordable splits</dt><dd className="text-right font-semibold">{briefing.affordableCount} {t("of","cikin")} {briefing.rows.length}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t("Stress test","Gwajin canji")}</dt><dd className="text-right font-semibold">{briefing.scenario ? briefing.scenarioLabel : `Price ${briefing.price}% · Harvest ${briefing.harvest}% · Costs ${briefing.expenses}%`}</dd></div>
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">
              {briefing.best ? `Best affordable split: ${briefing.best.label} (scenario margin ${money(briefing.best.stressed)}).`
                : briefing.lowestGap ? `No split fits both budgets. Lowest cash gap: ${briefing.lowestGap.label} needs ${money(briefing.lowestGap.gap)}.`
                : ''}
            </p>
            <Link href="/planner/#results" className="mt-3 flex items-center justify-between border-t pt-3 text-sm font-bold text-primary">Edit or review the plan <ArrowRight className="size-4"/></Link>
          </> : <div className="mt-3 space-y-3">
            <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true"/>
              Fix this in the planner before relying on numbers: {briefing.problem}
            </p>
            <Button asChild variant="outline"><Link href="/planner/">Open planner <ArrowRight/></Link></Button>
          </div>}
        </Card>

        <Card className="panel">
          <h2><ShieldCheck/> Boundaries &amp; privacy</h2>
          <ul className="space-y-3 text-sm">
            <li><b>Grounded in your plan.</b> Answers explain the snapshot above and Gona’s compiled historical data. No live quotes or price/yield forecasts.</li>
            <li><b>Not agronomic or finance advice.</b> No pesticide doses, planting dates, loan schedules or guaranteed margins. Verify a dated local buyer offer.</li>
            <li><b>When you send.</b> Gona’s server gets your question, up to six recent messages and the selected season, budget, scenario and active crop inputs. Bedrock receives the conversation and a calculated summary. Other seasons, farm names and expense breakdowns stay here unless you type them. Chat is not saved.</li>
            <li><b>Cost guardrails.</b> The public endpoint is rate-limited, caps output at {ASSISTANT_LIMITS.maxOutputTokens} tokens and falls back to a local guide if Bedrock is unavailable.</li>
          </ul>
        </Card>
      </div>
    </div>
  </>
}
