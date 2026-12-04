# 🚀 EDC BBIT — Official Website & Admin Portal
**Entrepreneurship Development Cell | Budge Budge Institute of Technology (BBIT), Kolkata**

Welcome to the official repository for the **EDC BBIT** website. Designed and developed by **Shruti Biswas** (Developer & Organizer) for the students and core committee of the Entrepreneurship Development Cell at BBIT.

---

## 🌟 Highlights & Features

- **Official Identity & Logo**: Integrated high-resolution EDC BBIT logo, sapphire-cyan color theme matching the cell's brand identity, and the official motto: *"From Job Seekers to Job Creators"*.
- **Administrator-managed website content**:
  - Supabase Auth protects the private `admin.html` portal with administrator email and password sign-in.
  - Administrators can add, edit, or remove core members and publish shared changes to the team directory.
  - Administrators can add, edit, or remove events with a form and publish them to the homepage without entering JSON.
  - Administrators can update homepage statistics, initiatives, and selected homepage text.
  - Supabase row-level security allows public visitors to read published content but only users with the administrator role to write it.
- **Student Onboarding Portal**:
  - Educates students across all departments (CSE, CSE-AI, IT, EE, ME, CE, ECE, MBA) on what EDC does, its incubation initiatives, and hackathons.
  - Interactive "Join the Cell" registration form.
  - Sends join applications to the shared Supabase database for administrator review. Requests have Pending / Approved / Rejected states; approved applicants appear in the member directory.
- **Event Notice Board**: Upcoming, ongoing, and archived events, managed in the admin portal with publish controls.
- **Speakers directory**: `/speakers/` derives speaker profiles from the existing event records.
- **Contact inbox**: Website contact form submissions are saved in Supabase and can be reviewed from the admin portal.
- **Flagship Events Showcase**:
  - Highlights milestones like **INNOV8 3.0** (32-hour hackathon), **Innovation Ignite 5.0**, and upcoming **E-Summit 2026**.
- **Social Connectivity**:
  - Prominent links to the [Official EDC BBIT LinkedIn](https://www.linkedin.com/company/ed-cell-bbit/).

---

## 🛠️ Tech Stack

- **HTML5**: Semantic markup, accessible dialog modals (`<dialog>`), structured meta tags.
- **Modern CSS3**: Glassmorphism, CSS Custom Properties, flexbox/grid responsive layouts, smooth scroll, dark theme with blue & cyan accents.
- **Vanilla JavaScript**: Zero build tools required; static fallback content remains available while Supabase provides shared published updates.
- **Mobile-ready**: Responsive layouts, safe-area spacing for notched iPhones, touch-sized controls, and phone-friendly forms, navigation, and event dialogs on iOS and Android.
- **Scroll-led experience**: Lightweight, reduced-motion-aware section reveals and an animated, larger EDC hero mark keep the same core content available across phones and laptops.

---

## 🚀 Getting Started

Simply open `index.html` in your browser, or run a local server:

```bash
# Using npx serve:
npx serve .

# Or using Python:
python -m http.server 8000
```

### Configure the admin portal and shared content

1. Create a Supabase project and open its SQL Editor.
2. Run [`supabase/setup.sql`](./supabase/setup.sql) to create the content, calendar, membership-request, and contact tables with row-level security policies. Re-running it on an existing project also removes Past Volunteer records from the stored member roster. Existing projects should also run [`supabase/migrations/20261205_join_request_unique_identity.sql`](./supabase/migrations/20261205_join_request_unique_identity.sql) to enforce one application per normalized email or mobile number across all application statuses. The migration preserves existing requests and stops with conflicting request IDs if duplicate records need review; resolve those conflicts and rerun it.
3. Keep the local placeholders in `supabase-config.js` for development. For deployment, add the Supabase project URL and publishable/anon key as GitHub repository **Actions secrets** named `SUPABASE_URL` and `SUPABASE_ANON_KEY`. The deploy workflow injects them into the generated site without committing them. Never use a service-role key.
4. In Supabase Authentication, disable public sign-ups and create or invite the administrator account. Use its email as the admin ID.
5. In the Supabase SQL Editor, assign the admin role to that existing account (replace the email):
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'admin@example.com';
   ```
   This is server-managed app metadata; never set the role in user-editable metadata. Sign out and back in after changing it.
6. In GitHub, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. Push to `main` or run the “Deploy EDC BBIT website” workflow manually. The workflow fails clearly if either Supabase secret is missing. The admin portal is at `/admin.html`; website content is stored in Supabase and appears to all visitors.
7. For Vercel, import this repository and configure `SUPABASE_URL` and `SUPABASE_ANON_KEY` as Project Environment Variables for the Production deployment. `vercel.json` runs the static preparation script and publishes `dist/`. The same build script is used for GitHub Pages and Vercel.

For local development with Supabase, replace the placeholders in `supabase-config.js` with the project's URL and publishable/anon key; do not commit real credentials. Until a real project is configured, the public site uses its bundled content and the admin portal shows a setup notice. Add the deployed site URL to Supabase Auth's allowed redirect URLs.

Core members and the Lead Developer are shown as permanent EDC members. After confirming that a member has passed out, an administrator can use **Move to former** in the Core members panel and save the roster. The profile then leaves the current team and appears in the homepage Former Members section and the alumni archive. Use **Return to current** if a move needs to be reversed; academic-year labels do not trigger automatic graduation.

---

## 🏛️ Leadership & Faculty Mentorship

- **Dr. Prof. Ashok Kumar Shaw** — **President, EDC BBIT & IIC**
  - *Dean (Research & Development)*, BBIT
  - *Professor & Head of Department (HOD)*, Mathematics & Basic Science and Humanities (BSH)
  - Specialization: Reliability Optimization, Fuzzy Mathematics, Inventory Systems, R&D Incubation
- **Dr. Prof. Munshi Yusuf Alam** — **Convener, EDC BBIT**
  - *Associate Professor*, Department of Computer Science & Engineering (Cyber Security)
  - Specialization: Pervasive Computing, IoT, Machine Learning, Cyber Security

---

## 👥 EDC & IIC Member Roster 2026

### Core Members
- **Rajib Karmakar** — 4th Year | Core Member (📞 9153136004)
- **Supravat Pal** — 4th Year | Core Member (📞 7439928855)
- **Tirtha Shankar Khan** — 4th Year | Core Member (📞 9382087189)
- **Arva Jatin** — 3rd Year | Core Member (📞 8240811834)
- **Avinaba Mitra** — 3rd Year | Core Member (📞 9734094131)

### Volunteers & Student Organizers
- **Shruti Biswas** — 2nd Year | Volunteer & Lead Developer (📞 7044411911)
- **Aritroy Kundu** — 3rd Year | Volunteer (📞 9382211382)
- **Navneet Singh** — 3rd Year | Volunteer (📞 7070444574)
- **Ankur Pal** — 3rd Year | Volunteer (📞 9875415054)
- **Khushi Kumari** — 3rd Year | Volunteer (📞 9608875808)
- **Surojit Roy** — 3rd Year | Volunteer (📞 7980488817)
- **Kuntal Mondal** — 3rd Year | Volunteer (📞 6294402163)
- **Sudip Pal** — 2nd Year | Volunteer (📞 9641718883)
- **Avnish Kumar** — 2nd Year | Volunteer (📞 7044313170)
- **Nitika Kumari** — 2nd Year | Volunteer (📞 7980460545)
- **Khushi Srivastav** — 2nd Year | Volunteer (📞 8240744408)
- **Anushree Jana** — 2nd Year | Volunteer (📞 8670218593)

---

## 📬 Contact & Location

- **LinkedIn**: [linkedin.com/company/ed-cell-bbit/](https://www.linkedin.com/company/ed-cell-bbit/)
- **Email**: edc.bbit.official@gmail.com
- **Address**: Budge Budge Institute of Technology (BBIT), Nischintapur, Budge Budge, Kolkata, West Bengal - 700137
