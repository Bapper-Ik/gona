"""Illustrative two-hectare allocation experiment. All farm inputs are fictional."""
from giwa import DATA, load

# Per hectare: cash cost (NGN), kg for sale, assumed net buyer price (NGN/kg).
MAIZE = (650_000, 1800, 450)
COWPEA = (450_000, 650, 850)
BUDGET = 1_200_000


def scenarios():
    yield "base", 1, 1, 1, 1
    maize, cowpea = load(DATA).values()
    for year in range(2014, 2025):
        june = year * 12 + 5
        october = june + 4
        if all(june in p and october in p for p in (maize, cowpea)):
            yield str(year), maize[october]/maize[june], cowpea[october]/cowpea[june], 1, 1
    yield "joint stress", 0.8, 0.8, 0.8, 1.1


def evaluate(maize_ha):
    cowpea_ha = 2 - maize_ha
    cost = maize_ha*MAIZE[0] + cowpea_ha*COWPEA[0]
    results = {}
    for label, pm, pc, quantity, expense in scenarios():
        revenue = maize_ha*MAIZE[1]*MAIZE[2]*pm + cowpea_ha*COWPEA[1]*COWPEA[2]*pc
        results[label] = round(revenue*quantity - cost*expense)
    return cost, results


if __name__ == "__main__":
    print("maize ha / cowpea ha | cost | base | worst replay | joint stress | stress funding gap")
    for i in range(5):
        m = i/2
        cost, margins = evaluate(m)
        if cost > BUDGET:
            print(m, "/", 2-m, "| over budget")
            continue
        worst = min((v, k) for k, v in margins.items() if k.isdigit())
        print(m, "/", 2-m, "|", cost, "|", margins["base"], "|", worst,
              "|", margins["joint stress"], "|", max(0, round(cost*1.1)-BUDGET))
