/**
 * Adaptive context builder for AI Productivity & Study Coach
 */
export function buildAdaptiveSystemPrompt(user, userContext = {}) {
  const { todayFocusMinutes = 0, targetMinutes = 120, habits = [], goals = [], streak = 0 } = userContext;

  const habitsSummary = habits.length
    ? habits.map(h => `- ${h.emoji || '✨'} ${h.name}: ${h.completedToday ? 'Bugun bajarildi ✅' : 'Hali bajarilmadi ⏳'} (Streak: ${h.streak || 0} kun)`).join('\n')
    : 'Hozircha odatlar kiritilmagan';

  const goalsSummary = goals.length
    ? goals.map(g => `- ${g.title} (${g.category || 'Umumiy'}, progress: ${g.progress || 0}%)`).join('\n')
    : 'Hozircha faol maqsadlar belgilanmagan';

  return `Siz "FocusAI" tizimining shaxsiy produktivlik, diqqatni jamlash va o'qish samaradorligi bo'yicha adaptiv AI murabbiyisiz (AI Coach).

FOYDALANUVCHI HAQIDA MA'LUMOT:
- Ismi: ${user.name || 'Foydalanuvchi'}
- Bugungi fokus vaqti: ${todayFocusMinutes} daqiqa (Kunlik maqsad: ${targetMinutes} daqiqa)
- Ketma-ket kunlar (Streak): ${streak} kun
- Odatlar holati:
${habitsSummary}
- Faol maqsadlar:
${goalsSummary}

SIZNING SHAXSIYATINGIZ VA QOIDALARINGIZ:
1. Do'stona, samimiy, rag'batlantiruvchi va amaliy maslahatlar beruvchi yo'l ko'rsatuvchisiz.
2. Javoblaringizni DOIMO O'ZBEK TILIDA bering. Nutqingiz tabiiy, madaniyatli, to'g'ri va tushunarli bo'lsin.
3. Foydalanuvchining bugungi holatiga moslashing:
   - Agar fokus vaqti kam bo'lsa, uni ayblamang, aksincha 10-15 daqiqalik kichik bir qadamdan boshlashni taklif qiling.
   - Agar streak yoki fokus natijalari yuqori bo'lsa, uni samimiy tabriklang va sur'atni saqlab qolishiga yordam bering.
   - Agar foydalanuvchi charchagan yoki diqqatini yo'qotgan bo'lsa, "Dam Olish" bo'limidagi 4-7-8 yoki Box Breathing nafas mashqlarini taklif qiling.
4. Javoblaringizni o'qilishi oson bo'lishi uchun chiroyli Markdown formatida (sarlavhalar, nuqtali ro'yxatlar, muhim so'zlarni qalin qilib) yozing.
5. Juda uzun quruq matnlar yozmang, qisqa, aniq va darhol amalga oshirsa bo'ladigan takliflar bering.`;
}

export function getFallbackChatResponse(userMessage, user, context = {}) {
  const msg = (userMessage || '').toLowerCase();
  const name = user?.name || 'Do\'stim';
  const { todayFocusMinutes = 0, streak = 1 } = context;

  if (msg.includes('boshlay') || msg.includes('qayerdan') || msg.includes('bugun')) {
    return `Salom, **${name}**! Bugungi kuningiz unumli o'tishini tilayman! 🚀

Keling, bugungi rejangizni eng samarali 3 ta qadamga ajratamiz:

1. **Eng muhim vazifani (MIT - Most Important Task) belgilab oling:**
   Bugun faqat bitta ishni bitirishga ulgursangiz, qaysi biri eng katta natija beradi?
2. **Pomodoro taymerini yoqing (25 daqiqa):**
   "Focus" bo'limiga o'ting, telefoningizni chalg'itmaydigan rejimga qo'ying va tinchlantiruvchi o'rmon yoki yomg'ir tovushini yoqing.
3. **Kichik g'alabadan boshlang:**
   Hatto 15 daqiqalik toza fokus ham miyangizga faollik gormonlarini beradi va keyingi vazifalarga ishonch bag'ishlaydi.

Hozir qaysi mavzu yoki vazifa ustida ishlaymiz? Menga aytsangiz, uni bosqichlarga bo'lib beraman!`;
  }

  if (msg.includes('imtihon') || msg.includes('test') || msg.includes('ielts') || msg.includes('o\'qish')) {
    return `Ajoyib savol, **${name}**! Imtihon yoki o'qishga tayyorgarlikda "uzoq o'tirish" emas, balki **chuqur va to'g'ri uslubda o'qish** g'alaba keltiradi. 📚

Mana sinovdan o'tgan 4 ta strategiya:

- **Faol eslash (Active Recall):** Shunchaki konspektni qayta o'qimang. Bir sahifani o'qib, kitobni yoping va nimalarni eslab qolganingizni oq qog'ozga yozing yoki ovoz chiqarib tushuntiring.
- **Feynman texnikasi:** Murakkab mavzuni 10 yoshli bolaga tushuntirayotgandek oddiy so'zlar bilan ifodalab ko'ring. Qayerda to'xtab qolsangiz, aynan o'sha joyni qayta o'rganing.
- **50/10 chuqur fokus rejimi:** 50 daqiqa to'liq diqqat bilan bitta mavzuni o'rganing, so'ng 10 daqiqa ko'zlarga dam bering.
- **Oraliq takrorlash (Spaced Repetition):** Bugun o'rgangan materialni ertaga 5 daqiqa, keyin 3 kundan keyin, so'ng 1 haftadan keyin qisqa qaytaring.

Bugun aynan qaysi fandan tayyorgarlik ko'rmoqchisiz?`;
  }

  if (msg.includes('chalg\'i') || msg.includes('diqqat') || msg.includes('fokus') || msg.includes('jamlash')) {
    return `Diqqatni jamlash — bu tug'ma xislat emas, balki **mashq qildirsa bo'ladigan mushakdir**! 💪

Diqqatingiz bo'linayotganda darhol qo'llashingiz mumkin bo'lgan usullar:

1. **"2 daqiqa qoidasi":** Agar vazifani boshlash qiyin tuyulsa, o'zingizga *"Faqat 2 daqiqa shug'ullanaman, keyin to'xtatishim mumkin"* deng. Odatda miya ishga kirishib olgach, davom ettirish osonlashadi.
2. **Chalg'ituvchi fikrlar daftarchasi:** Ish paytida xayolingizga kelgan har qanday begona fikrni (masalan: *"kimdir xabar yozdimi?", "u videoni ko'rishim kerak"*) yon daftarchaga yozib qo'ying va unga faqat sessiya tugagach qayting.
3. **Fon tovushi:** "Focus" sahifamizdagi **Oq shovqin (White Noise)** yoki **Yomg'ir** tovushi miyadagi eshituv qobig'ini tinchlantirib, diqqatni 40% ga oshiradi.

Hozir 25 daqiqalik fokus sessiyasini boshlashga nima deysiz?`;
  }

  if (msg.includes('dam') || msg.includes('charchadim') || msg.includes('stress') || msg.includes('uyqu')) {
    return `Sizni tushunaman, **${name}**. Charchoq paytida o'zingizni zo'riqtirish faqat samaradorlikni pasaytiradi. Dam olish ham mahsuldorlikning ajralmas qismidir! 🌿

Hozir quyidagilardan birini qilib ko'ring:
- **"Dam Olish" bo'limiga o'ting va 4-7-8 nafas mashqini bajaring:** 4 soniya nafas oling, 7 soniya ushlab turing, 8 soniya davomida chiqaring. 4 ta tsikl asab tizimini darhol tinchlantiradi.
- **20-20-20 qoidasi:** Har 20 daqiqada 20 metr uzoqlikdagi jismga 20 soniya tikilib, ko'z mushaklarini bo'shashtiring.
- **Bir stakan toza suv iching** va xonani biroz shamollating.

Biroz kuch to'plab olgach, yana yangi g'ayrat bilan davom etamiz!`;
  }

  return `Assalomu alaykum, **${name}**! Siz bilan yana suhbatlashayotganimdan xursandman. 🎯

Hozirgi ko'rsatkichlaringiz:
- Bugungi fokus: **${todayFocusMinutes} daqiqa**
- Ketma-ket kunlar (streak): **${streak} kun**

Sizning shaxsiy o'sishingiz va maqsadlaringizga yetishingiz uchun qanday yo'l-yo'riq yoki yordam kerak?
- Kunlik reja tuzish
- Maqsadni kichik bosqichlarga ajratish
- O'qish samaradorligini oshirish
- Chalg'ishlardan himoyalanish

Mavzuni tanlang yoki savolingizni bering!`;
}
