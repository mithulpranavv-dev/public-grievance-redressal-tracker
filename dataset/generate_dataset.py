"""Generates backend/src/main/resources/data/grievances.csv (pipe-delimited). Run: python3 generate_dataset.py"""
import random
random.seed(7)
T = {
 "Water Supply": [("No drinking water supply for four days","Tap water has not reached our street for four days and residents depend on private tankers.","HIGH"),
   ("Pipeline leak near bus stop","A main pipe is leaking and wasting water on the road near the bus stop.","MEDIUM"),
   ("Muddy and contaminated tap water","Tap water is muddy with a foul smell and several children have fallen sick.","HIGH")],
 "Roads & Infrastructure": [("Large pothole on main road","A deep pothole on the main road is causing two-wheeler falls every week.","HIGH"),
   ("Streetlight not working for weeks","Streetlight on our lane has not worked for weeks and the road is dark at night.","MEDIUM"),
   ("Damaged footpath near school","Footpath tiles are broken near the school gate, risky for students.","MEDIUM")],
 "Electricity": [("Frequent power cuts every evening","Power outage for two to three hours every evening for the past week.","HIGH"),
   ("Transformer making loud noise","The street transformer is sparking and humming loudly, it looks dangerous.","CRITICAL"),
   ("Wrong amount in current bill","The electricity meter reading and current bill amount do not match, please correct it.","LOW")],
 "Sanitation & Waste": [("Garbage not collected for a week","Door-to-door waste collection has not happened for a week and the street stinks.","MEDIUM"),
   ("Sewage overflow on street","Drain is blocked and sewage overflow is entering houses during rain.","HIGH"),
   ("Mosquito breeding in open drain","Stagnant water in the open drain is causing mosquito breeding, please arrange fogging.","MEDIUM")],
 "Public Safety": [("Drunk gangs near bus stand at night","Groups of drunk men harass women near the bus stand after 9 PM, area feels unsafe.","HIGH"),
   ("Bike theft in apartment lane","Three two-wheeler theft cases in our lane this month, need police patrol.","MEDIUM"),
   ("Illegal parking blocking ambulance route","Vehicles parked illegally block the hospital road and ambulances struggle to pass.","HIGH")],
 "Healthcare": [("Doctor absent at primary health centre","No doctor is available at the health centre in the mornings, patients wait for hours.","HIGH"),
   ("Medicines out of stock","Basic medicines for fever and diabetes are out of stock at the government clinic.","MEDIUM"),
   ("Request for vaccination camp","Please arrange a vaccination camp in our ward for children and elders.","LOW")],
 "Education": [("Government school lacks teachers","Class 9 has had no maths teacher for two months and students are suffering.","HIGH"),
   ("Scholarship amount not credited","Post-matric scholarship has not been credited to the student account since last year.","MEDIUM"),
   ("Classroom roof leaking","Classroom roof leaks heavily in rain and students cannot attend class.","MEDIUM")],
 "Transport": [("Bus not running on scheduled route","The route bus has not come for a week and office goers are stranded.","MEDIUM"),
   ("Auto drivers overcharging fare","Auto drivers refuse the meter and demand double fare near the railway station.","LOW"),
   ("Driving licence renewal pending","Driving licence renewal has been pending for two months, request for information.","LOW")],
 "Revenue & Documents": [("Community certificate delayed","Community certificate application is pending beyond the promised time.","LOW"),
   ("Patta transfer not processed","Land patta transfer file has not moved for three months at the taluk office.","MEDIUM"),
   ("Old age pension not received","Old age pension has not been credited for four months, please check.","HIGH")],
}
LOC = ["Thoothukudi - Ward 12","Thoothukudi - Ward 5","Madurai - Anna Nagar","Tiruchirappalli - Srirangam","Chennai - Velachery","Coimbatore - RS Puram","Salem - Fairlands","Tirunelveli - Palayamkottai","Erode - Perundurai Road","Vellore - Katpadi","Thanjavur - Medical College Road","Nagercoil - Vadasery"]
NAMES = ["Arun Kumar","Priya Dharshini","Karthik Raja","Meena Lakshmi","Suresh Babu","Divya Bharathi","Mohamed Ismail","Anitha Selvam","Ramesh Pandian","Kavitha Murugan","Joseph Antony","Lakshmi Narayanan","Vignesh Kannan","Sangeetha Rani","Hari Prasad"]
rows = ["title|description|category|priority|status|location|citizen|daysAgo"]
for _ in range(180):
    cat = random.choice(list(T)); t, d, p = random.choice(T[cat]); days = random.choices(range(1, 150), weights=[3]*30+[2]*50+[1]*69)[0]
    if days < 4: st = random.choice(["SUBMITTED","SUBMITTED","UNDER_REVIEW"])
    elif days < 12: st = random.choice(["UNDER_REVIEW","IN_PROGRESS","IN_PROGRESS","RESOLVED"])
    else: st = random.choices(["IN_PROGRESS","RESOLVED","REJECTED","UNDER_REVIEW"], weights=[8,78,6,8])[0]
    rows.append("|".join([t, d, cat, p, st, random.choice(LOC), random.choice(NAMES), str(days)]))
open("../backend/src/main/resources/data/grievances.csv", "w", encoding="utf-8").write("\n".join(rows) + "\n")
print(len(rows)-1, "rows written")
