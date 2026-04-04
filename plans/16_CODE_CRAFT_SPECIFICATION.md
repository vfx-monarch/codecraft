# CodeCraft Platform Specification

## Overview

| Attribute | Value |
|-----------|-------|
| Project Name | CodeCraft |
| Previous Name | CyberVault |
| Type | Full-stack web application (Next.js + Supabase) |
| Purpose | Software engineering education, IT services, and structured learning platform |

---

## 1. Brand Changes

### 1.1 Name Change
- **From**: CyberVault
- **To**: CodeCraft

### 1.2 Logo/Icon
- Current: Shield icon
- Keep Shield icon but update branding to "CodeCraft"

### 1.3 Files to Update
| File | Change Required |
|------|-----------------|
| `app/layout.tsx` | Update metadata (title, description, keywords) |
| `app/page.tsx` | Replace all "CyberVault" references with "CodeCraft" |
| All page files | Replace navigation brand name |
| Footer sections | Update copyright and brand name |

---

## 2. Navigation Structure

### 2.1 Updated Navigation Items
```
Home → /
About → /about
Services → /services
Blog → /blog
Contact → /contact
```

### 2.2 Existing Pages to Keep
- `/paths` - Learning Paths
- `/courses` - Courses
- `/labs` - Labs
- `/community` - Community
- `/pricing` - Pricing

### 2.3 New Pages to Create
- `/about` - About page
- `/services` - Services page
- `/blog` - Blog page (placeholder)
- `/contact` - Contact page

---

## 3. Home Page Specification

### 3.1 Hero Section
| Element | Content |
|---------|---------|
| Headline | "Build With Engineers Who Care About Quality" |
| Subtext | Explain software engineering, IT services, and structured learning |
| CTA 1 | "Explore Courses" → `/courses` |
| CTA 2 | "Work With Us" → `/contact` |

### 3.2 Services Overview Section
Brief descriptions of:
- **Practice and Competition**: Weekly CTF Challenges, Leaderboard, Badges, Certificates
- **Practice Sandbox**: Free environment to practice anytime, not tied to course
- **Alumni Network**: Graduates stay connected, share jobs, refer students

### 3.3 Journey Section
**Content**: "Founded in [Year], CodeCraft has evolved from a start-up into a respected leader in the software development and IT solutions space. Over the years, we have partnered with numerous clients to navigate technological challenges, achieving significant milestones and receiving accolades for our innovative approach and commitment to customer satisfaction."

**Element**: "LEARN MORE" link button → `/about`

### 3.4 Learning Paths Section
Display existing course paths (keep as is):
- Cybersecurity Foundations
- Ethical Hacking
- Defensive Security
- Cloud Security

### 3.5 Target Audience Section
Explain who the platform is for (career changers, beginners, professionals, etc.)

### 3.6 Community Section
**Title**: "Growing Community of Learners"

**Disclaimer**: "Testimonials will appear as the platform grows"

---

## 4. About Page Specification

### 4.1 Page Structure
Route: `/about`

### 4.2 Content Sections

#### 4.2.1 Career Services
| Feature | Description |
|---------|-------------|
| **CV/Resume Builder** | Learner fills in skills → AI generates professional cybersecurity-focused CV tailored to desired job → Downloadable as PDF |
| **LinkedIn Profile Optimizer** | AI reviews LinkedIn → suggests improvements based on completed courses and skills → helps get noticed by recruiters |

#### 4.2.2 Practice and Competition
| Feature | Description |
|---------|-------------|
| **Weekly CTF Challenges** | New challenge every week → Leaderboard → Winners get badges → Top 3 get certificate → Keeps learners coming back |
| **Cybersecurity News Feed** | Latest threats and CVEs, tool updates, industry news → Keeps platform relevant → Reason to visit daily even without a lesson |
| **Practice Sandbox** | Free environment to practice anytime → Not tied to a course → Just open terminal and explore |

#### 4.2.3 Community and Networking
| Feature | Description |
|---------|-------------|
| **Mentorship Matching** | Advanced learners mentor beginners → 1 hour per week → Both get recognition → Mentor gets special badge → Community builds itself |
| **Study Groups** | Learners form groups → Study same path together → Accountability partners → Group challenges → Reduces churn massively |
| **Alumni Network** | Graduates stay connected → Share job opportunities → Refer new students → Benefits you: word of mouth referrals from graduates |

#### 4.2.4 Tools and Resources
| Feature | Description |
|---------|-------------|
| **Cybersecurity Toolkit** | Curated list of best free security tools → How to use each one → Download links → Always kept updated → Bookmarked by professionals |
| **Cheat Sheet Library** | Nmap commands, Metasploit commands, Linux commands, SQL injection payloads → Downloadable PDFs → Free for all users → Drives organic traffic from Google |
| **Glossary** | Every cybersecurity term explained simply → Free and public → Drives massive SEO traffic → Beginners bookmark this |

#### 4.2.5 Certification Preparation
| Feature | Description |
|---------|-------------|
| **Exam Prep Courses** | CompTIA Security+, CEH preparation, OSCP preparation → Practice exam questions → Learners pay extra for this → High value add on |
| **Study Plans** | AI generates study plan suited for them → Based on exam date → Based on current knowledge → Tells them exactly what to study each day if they have bad time management or for it to be easier |

---

## 5. Services Page Specification

### 5.1 Route
`/services`

### 5.2 Content
Talk about services and explain how they help clients:
- Software Development
- IT Solutions
- Custom Development
- Consulting

---

## 6. Blog Page Specification

### 6.1 Route
`/blog`

### 6.2 Content
Placeholder for blog functionality - can be implemented later

---

## 7. Contact Page Specification

### 7.1 Route
`/contact`

### 7.2 Content
- Contact information
- Form for inquiries
- Business details

---

## 8. Implementation Order

### Phase 1: Brand Update
1. Update `app/layout.tsx` metadata
2. Update navigation in all pages
3. Update footer brand names

### Phase 2: Home Page Overhaul
1. Update hero section
2. Add services overview
3. Add journey section
4. Update learning paths section (keep existing paths)
5. Add target audience section
6. Add community section

### Phase 3: New Pages
1. Create `/about` page
2. Create `/services` page
3. Create `/blog` page (placeholder)
4. Create `/contact` page

---

## 9. Technical Notes

- Current tech stack: Next.js, TypeScript, Tailwind CSS, Supabase, Clerk auth
- Keep existing components and styling
- Update content only, maintain functionality
- Preserve existing learning paths functionality