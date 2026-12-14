# إزاي تضيف شغل Person 7 على المشروع

1. انسخ الملفات دي في الأماكن بتاعتها في الـ repo:
   - backend/models/Booking.js
   - backend/routes/bookings.js   (لو مفيش فولدر routes اعمله)
   - frontend/booking.html
   - frontend/js/booking.js
   - frontend/css/booking.css
   - .gitignore (في الـ root. لو موجود أصلًا، تأكد بس إن فيه node_modules/ و .env)

2. افتح backend/server.js وضيف سطر واحد بعد `app.use(express.json());`
   وقبل `app.listen(...)`:

   app.use('/api/bookings', require('./routes/bookings'));

   (وتأكد إن cors متفعّل لو الـ frontend بيتفتح من Live Server:
    const cors = require('cors'); app.use(cors());  -> و npm install cors)

3. تأكد إن اسم ملف الـ model بتاع الفندق هو backend/models/Hotel.js
   وإن الـ GET /api/hotels موجود (Person 3). لو الاسم مختلف غيّره في
   routes/bookings.js (سطر require('../models/Hotel')).

4. في booking.html: لو ملف الـ CSS الرئيسي مش css/style.css غيّر المسار.
   وفي booking.css غيّر أسماء الـ variables (--card-bg, --text, --border) لو مختلفة.

5. شغّل: cd backend && npm install && npm run seed && npm run dev
   وجرّب: http://localhost:3000/api/bookings  (المفروض [])
   ثم افتح frontend/booking.html وجرّب حجز.

6. git add . && git commit -m "Add bookings API and booking page" && git push

7. زرار "Book Now" لصفحة الـ Details (اطلبه من Person 5):
   <a href="booking.html?hotelId=ID_HERE">Book Now</a>

8. الجزء الخاص بالـ README: انسخ محتوى README_bookings_section.md.
