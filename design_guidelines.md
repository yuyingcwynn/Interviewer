# Voice Interviewer App - Design Guidelines

## Design Approach
**Selected Approach:** Design System with Custom Voice Elements
- **Primary System:** Apple HIG-inspired minimalism with Stripe's restraint
- **Rationale:** Utility-focused app requiring clarity during voice interactions while maintaining professional credibility
- **Key Principles:** Clarity during conversation, visual feedback for voice states, personality through typography and subtle color

## Core Design Elements

### A. Color Palette

**Light Mode:**
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Primary (Active Interview): 200 85% 45%
- Success (Recording): 142 70% 45%
- Muted Text: 0 0% 45%
- Text: 0 0% 10%

**Dark Mode:**
- Background: 222 20% 8%
- Surface: 222 18% 12%
- Primary: 200 80% 55%
- Success: 142 65% 50%
- Muted Text: 0 0% 60%
- Text: 0 0% 95%

### B. Typography
- **Primary Font:** Inter (Google Fonts) - Clean, professional
- **Display Font:** Space Grotesk (Google Fonts) - For interviewer names and personality
- **Hierarchy:**
  - H1: 2.5rem/3rem (interviewer selection titles)
  - H2: 1.875rem/2.25rem (section headers)
  - Body: 1rem/1.5rem (transcripts, article text)
  - Small: 0.875rem/1.25rem (metadata, timestamps)

### C. Layout System
**Spacing Primitives:** Tailwind units of 2, 4, 8, 12, 16 (p-2, p-4, p-8, p-12, p-16)
- Consistent rhythm using multiples of 4
- Component padding: p-6 to p-8
- Section spacing: py-12 to py-16
- Container max-width: max-w-6xl for main content
- Transcript area: max-w-4xl for optimal reading

### D. Component Library

**1. Interviewer Selection Cards**
- Grid layout: 3 columns desktop (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Card style: Elevated with subtle shadow, rounded-xl borders
- Content: Large interviewer icon/avatar, name (Space Grotesk, font-semibold), brief description
- Hover state: Slight lift (shadow increase), subtle scale
- Active selection: Border highlight with primary color

**2. Voice Interface Panel**
- Centered conversation area with maximum focus
- Prominent voice visualization: Circular waveform or pulsing indicator (120px diameter)
- State indicators:
  - Idle: Muted gray circle
  - Listening: Animated blue pulse
  - Speaking: Green waveform animation
  - Processing: Rotating loader
- Controls below visualization: Large rounded buttons (Start/Pause/End Interview)

**3. Live Transcript Display**
- Side panel (desktop) or bottom sheet (mobile)
- Auto-scrolling message list
- Speaker differentiation:
  - Interviewer messages: Left-aligned, subtle background
  - User messages: Right-aligned, primary color tint
- Timestamp on each message (small, muted)
- Smooth scroll animations for new messages

**4. Article Generation View**
- Full-width container with reading-optimized typography
- Article header: Title, date, interviewer type
- Generated content: max-w-prose for comfortable reading
- Action buttons: Download as PDF, Copy to Clipboard, Share
- Professional formatting: Proper paragraph spacing, pull quotes if relevant

**5. Navigation & Controls**
- Minimal top bar during conversation (interviewer name, timer, end button)
- Session controls: Clearly visible pause/resume buttons with icons
- Exit confirmation modal for safety

### E. Animations
**Strategic Use Only:**
- Voice visualization: Smooth waveform or pulse (using CSS animations)
- Message appearance: Subtle fade-in for new transcript entries
- State transitions: 200ms ease for button states
- Loading states: Subtle spinner for AI processing
- NO decorative animations - maintain focus on conversation

## Page Structure

**1. Home/Selection Screen**
- Header: App title and tagline
- Interviewer grid: 6-8 personality options displayed as cards
- Each card shows personality icon, name, brief style description
- Footer: Simple links (About, Privacy)

**2. Interview Session Screen**
- Centered voice interface with real-time visual feedback
- Split layout (desktop): Conversation area (60%) + Live transcript (40%)
- Mobile: Stacked with transcript accessible via bottom drawer
- Session timer displayed prominently
- Clear "End Interview" button always accessible

**3. Article Result Screen**
- Clean reading layout with generated article
- Meta information: Interview date, duration, interviewer type
- Action toolbar: Download, share, start new interview
- Option to view full transcript alongside article

## Images
- **Interviewer Cards:** Use illustrated avatar icons from Heroicons or custom illustrations (not photos)
- **Empty States:** Microphone illustration for "Start your first interview"
- **NO hero image** - This is a function-first app, launch directly into interviewer selection

## Interaction States
- Buttons: Clear hover (slight brightness increase), active (scale down), disabled (50% opacity)
- Cards: Hover lift, selected state with border
- Voice states: Clear visual differentiation through color and animation
- Loading: Spinner or progress indicator, never leave user wondering

## Accessibility
- High contrast for all text on backgrounds
- ARIA labels for voice states
- Keyboard navigation for all controls
- Clear focus indicators
- Screen reader announcements for conversation turns