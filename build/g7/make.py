# -*- coding: utf-8 -*-
import json, os, shutil, sys
from specs import L1, L2
from konspekt import K1, K2
OUT = sys.argv[1]
tpl = open('template.html', encoding='utf-8').read()

def render(L):
    data = {k: L[k] for k in ("id","goal","theory","steps","quiz","fields")}
    h = (tpl.replace("__TITLE__", L["title"]).replace("__BADGE__", L["badge"])
            .replace("__ID__", L["id"]).replace("__H1__", L["h1"]).replace("__SUB__", L["sub"])
            .replace("__DATA__", json.dumps(data, ensure_ascii=False).replace("</","<\\/")))
    return h

CRIT = {
 L1["id"]: [
  ("Тест","частка","",2),
  ("Виконано","містить","таблицю створено; відсортовано; автозаповнення; ROUND; COUNTIF; COUNTIFS; умовне форматування; збережено",2),
  ("Підсумкова Ковальчук","точно","5",1),
  ("Відсутніх 02.12","точно","3",1),
  ("Середній рівень","точно","2",1),
  ("Висновок","ШІ","Висновок власними словами: названо функції та їх призначення (AVERAGE і ROUND — підсумкова оцінка; COUNTIF — відсутні й рівні з однією умовою; COUNTIFS — рівні «від і до»), вказано, що найбільше аргументів має COUNTIFS (кілька пар «діапазон — умова»), і пояснено, що умовне форматування автоматично виділяє рівні кольором, коли змінюються оцінки. Якщо щось не вдалося на телефоні — зазначено що саме.",2),
  ("Посилання на таблицю","вчитель","Учитель відкриває таблицю: 7 учнів і 4 дати; прізвища за абеткою; у G формула ROUND(AVERAGE); внизу COUNTIF/COUNTIFS (відсутні та 4 рівні); умовне форматування підсумкових оцінок (високий — червоний, достатній — синій, середній — зелений, початковий — чорний); доступ «Читач»; назва «Практична робота 7 Прізвище».",3),
 ],
 L2["id"]: [
  ("Тест","частка","",3),
  ("Дослід 1 (крок 6)","точно","60",1),
  ("Дослід 2 (крок 3)","точно","57",1),
  ("Дослід 3 (крок 2)","точно","56",1),
  ("Дослід 4 (L=210)","точно","126",1),
  ("Точний час","точно","54",1),
  ("Відповідь 1","ШІ","Пояснено, що в таблиці час зустрічі береться з найближчого кроку: за великого кроку момент зустрічі «перескакується» (60 → 57 → 56), чим менший крок, тим ближче результат до точного (≈ 54 хв) і тим докладніша таблиця. Власними словами.",3),
  ("Відповідь 2","ШІ","Названо власні L, v1, v2 і крок; указано час, який дала таблиця; порівняно його з розрахунком за формулою t = L / (v1 + v2) · 60 (збігається або трохи більший — пояснено кроком часу). Дані правдоподібні (v1, v2 > 0; L > 0).",3),
 ],
}
LESSONS = {
 L1["id"]: (L1, "практична", "7 клас · Практична робота 7 · Функції табличного процесора. Умовне форматування", "2026-12-17 9:25"),
 L2["id"]: (L2, "формувальне", "7 клас · § 27 · Реалізація математичних моделей в електронних таблицях", "2026-12-17 14:45"),
}
for lid,(L,kind,name,opens) in LESSONS.items():
    d = os.path.join(OUT, "lessons", lid); os.makedirs(d, exist_ok=True)
    open(os.path.join(d,"index.html"),"w",encoding="utf-8").write(render(L))
    open(os.path.join(d,"konspekt.md"),"w",encoding="utf-8").write(K1 if lid==L1["id"] else K2)
    spec = {"id":lid,"name":name,"kind":kind,"opens":opens,
            "report_fields":[{"name":f["name"],"type":f["type"],"label":f["label"]} for f in L["fields"]],
            "criteria":[{"field":a,"type":b,"expected":c,"max":m} for a,b,c,m in CRIT[lid]]}
    open(os.path.join(d,"lesson.json"),"w",encoding="utf-8").write(json.dumps(spec,ensure_ascii=False,indent=2))

# TSV для таблиці
os.makedirs(os.path.join(OUT,"sheets"),exist_ok=True)
with open(os.path.join(OUT,"sheets","Уроки - нові рядки.tsv"),"w",encoding="utf-8") as f:
    for lid,(L,kind,name,opens) in LESSONS.items():
        f.write("\t".join([lid,name,kind,opens,""])+"\n")
with open(os.path.join(OUT,"sheets","Критерії - нові рядки.tsv"),"w",encoding="utf-8") as f:
    for lid in LESSONS:
        for a,b,c,m in CRIT[lid]:
            f.write("\t".join([lid,a,b,c,str(m)])+"\n")
print("built")
