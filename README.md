# SkipBook — QA Engineering Assessment

A production-grade, fully-tested 4-step waste skip booking flow.  
Built with **Next.js 14 · TypeScript · Tailwind CSS**

---

## ▶ How to Run

### Option A — Node.js (recommended for development)

**Requirements:** Node.js 18 or higher ([download at nodejs.org](https://nodejs.org))

```bash
# 1. Open a terminal inside this folder (skip-booking/)
# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev

# 4. Open in your browser
# http://localhost:3000
```

---

### Option B — Docker (no Node.js needed)

**Requirements:** Docker Desktop ([download at docker.com](https://docker.com))

```bash
# 1. Make sure Docker Desktop is open and running
# 2. Open a terminal inside this folder (skip-booking/)
# 3. Single command to build and run
docker compose up

# 4. Open in your browser
# http://localhost:3000

# To stop the app:  Ctrl+C, then:
docker compose down
```

---

## 🧪 Running Postman Tests

1. Open Postman desktop app  
2. **Import** → select `postman/Skip_Booking_QA.postman_collection.json`  
3. **Import** again → select `postman/Skip_Booking_Local.postman_environment.json`  
4. Top-right dropdown → activate **Skip Booking — Local**  
5. Make sure the app is running on port 3000 first  
6. Click the collection → **Run collection** → execute all 45 tests  

---

## 📁 Project Structure

```
skip-booking/
├── app/
│   ├── api/
│   │   ├── postcode/lookup/route.ts
│   │   ├── waste-types/route.ts
│   │   ├── skips/route.ts
│   │   └── booking/confirm/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── StepIndicator.tsx
│   ├── PostcodeStep.tsx
│   ├── WasteTypeStep.tsx
│   ├── SkipStep.tsx
│   └── ReviewStep.tsx
├── lib/
│   ├── types.ts
│   └── fixtures.ts
├── postman/
│   ├── Skip_Booking_QA.postman_collection.json
│   └── Skip_Booking_Local.postman_environment.json
├── manual-tests.md
├── bug-reports.md
├── Dockerfile
└── docker-compose.yml
```

---

## 🔑 Test Postcodes

| Postcode   | Behaviour                                     |
|------------|-----------------------------------------------|
| SW1A 1AA   | Returns 13 addresses                          |
| EC1A 1BB   | Returns 0 addresses — triggers empty state    |
| M1 1AE     | 3-second delay — tests loading skeleton       |
| BS1 4DJ    | 500 error on first call, success on retry     |

---

## 💰 Price Breakdown

Skip prices shown ex. VAT. Review step adds 20% VAT.  
Example: 4-yard £120 + £24 VAT = **£144 total**

---

## 🛠 Test Data Strategy

All fixtures are deterministic server-side in `lib/fixtures.ts`.  
No mocking library needed. The BS1 4DJ failure counter resets on server restart.

## Screenrecording
A flow is recorded in screen-capture.webm file.


