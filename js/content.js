/* Core curriculum (fixed in code) + starter content (editable by admins).
   ------------------------------------------------------------------------
   ZONES and SKILLS are the CRM teaching content. They live in code so they
   can't be changed casually; have a certified CRM teacher review any edits.

   SCHEMAS describes each type of content admins can manage.
   SEED is the starter content loaded the first time the app runs. Admins can
   edit, unpublish or replace all of it from the dashboard.

   The Community Resiliency Model (CRM)(R) was developed by the
   Trauma Resource Institute (traumaresourceinstitute.com). */
window.TRY = window.TRY || {};

(function (TRY) {
  'use strict';

  /* ---------- The organization ----------
     Everything about T.R.Y. lives here, so names, links and wording can be
     updated in one place. Source: try4resilience.org and T.R.Y. leadership.
     Have T.R.Y. confirm this text before launch. */
  TRY.ORG = {
    name: 'Together for Resilient Youth',
    short: 'T.R.Y.',
    since: 2006,
    base: 'Durham, North Carolina',
    reach: 'Based in Durham, North Carolina, with a North Carolina, national, and international reach.',
    site: 'https://try4resilience.org',
    email: 'wanda.durhamtry@gmail.com',
    youthName: 'Champions of Change',
    mission: 'T.R.Y. uses a public-health and socio-ecological approach to address the adverse experiences and inequitable conditions that drive substance use, violence, and mental-health challenges. We strengthen protective factors, build resilience, and reduce community risk through community engagement, advocacy, mobilization, and collective impact.',
    vision: 'A community where every child, youth, and family can thrive because the conditions that create harm have been replaced with safety, connection, opportunity, and collective wellbeing.',
    values: [
      ['Dignity', 'We honor the inherent worth of every person and create spaces where lived experience is respected, not judged.'],
      ['Spaces', 'We examine the environments that show risk in communities and work to ensure access to health, safety, and opportunity.'],
      ['Community Power', 'We believe solutions are strongest when they are created, led, and sustained by the people most impacted.'],
      ['Healing and Resilience', 'We strengthen protective factors, supportive relationships, and community networks that help families thrive across generations.'],
      ['Accountability', 'We commit to transparent reporting, evidence-informed practice, and continuous improvement grounded in real outcomes.'],
      ['Collective Impact', 'We mobilize partners across sectors to address the social, economic, and environmental conditions that shape health.']
    ],
    // Programs young people and families can join (links go to T.R.Y.'s site)
    involved: [
      { name: 'LIFT Youth Health Ambassadors', who: 'For youth', url: 'https://try4resilience.org/lift', icon: 'megaphone',
        text: 'Train as a health ambassador and a trusted messenger for other young people. Each month you get a prevention tip and respond your way, through writing, art, video, or song, then share it at a short online rally.' },
      { name: 'Resilient Together', who: 'For families', url: 'https://try4resilience.org/resilient-together', icon: 'community',
        text: 'Connect with other families and with youth and community members to share your experience.' },
      { name: 'Become a Champion of Change', who: 'For everyone', url: 'https://try4resilience.org/try-coalition', icon: 'sparkle',
        text: 'Join the T.R.Y. Coalition, a community working together on prevention, health, and safety.' },
      { name: 'T.R.Y. Knowledge Center', who: 'For learning', url: 'https://try4resilience.org/knowledge-center-try', icon: 'book',
        text: 'Articles and resources on community mental health, prevention, and resilience.' }
    ],
    programs: [
      ['LIFT', 'Youth and adult health ambassadors spreading prevention messages peer to peer.', 'https://try4resilience.org/lift'],
      ['Resilient Together', 'Connecting families and sharing lived experience.', 'https://try4resilience.org/resilient-together'],
      ['Coping Together', 'A family support model for parents, originally developed in Kenya and brought to North Carolina.', 'https://try4resilience.org/try-programs'],
      ['Durham Joins Together', 'A collective-impact effort with local government on the opioid crisis.', 'https://try4resilience.org/try-programs'],
      ['Good Neighbor Business Network', 'Businesses working for healthy, resilient youth.', 'https://try4resilience.org/business'],
      ['Prevention initiatives', 'Alcohol, tobacco, opioid overdose, and violence prevention.', 'https://try4resilience.org/try-programs']
    ]
  };

  TRY.ZONES = {
    high: {
      id: 'high', name: 'High Zone', label: 'Stuck on high',
      feel: 'Wired, edgy, racing, on alert',
      signs: ['Racing heart', 'Tight chest or jaw', 'Can’t sit still', 'Irritable or snappy', 'Anxious or panicky', 'Hard to focus'],
      skills: ['help-now', 'grounding']
    },
    rz: {
      id: 'rz', name: 'Resilient Zone', label: 'In my zone',
      feel: 'Okay, steady, able to handle things',
      signs: ['Breathing feels easy', 'Can think clearly', 'Annoyed sometimes, but not overwhelmed', 'Sad sometimes, but not swept away', 'Feel connected to people'],
      skills: ['tracking', 'shift-stay']
    },
    low: {
      id: 'low', name: 'Low Zone', label: 'Stuck on low',
      feel: 'Heavy, numb, tired, shut down',
      signs: ['Heavy or tired body', 'Numb or “blah”', 'Want to hide or be alone', 'Hard to get started', 'Feel far away from people'],
      skills: ['resourcing', 'gesturing']
    },
    unsure: {
      id: 'unsure', name: 'Not sure', label: 'Not sure yet',
      feel: 'Hard to tell right now, and that’s okay',
      signs: [],
      skills: ['tracking', 'grounding']
    }
  };

  // p = optional pause in seconds for the guided practice timer
  TRY.SKILLS = [
    {
      id: 'tracking', name: 'Tracking', tag: 'Notice what’s happening inside',
      what: 'Tracking means paying attention to the sensations inside your body and noticing whether they feel pleasant, unpleasant, or neutral.',
      why: 'Sensations are how your nervous system talks to you. When you can read them, you can catch stress early and notice when you’re settling back into your Resilient Zone.',
      when: 'Anytime. Tracking is the base for every other skill.',
      steps: [
        { t: 'Get comfortable wherever you are. You can keep your eyes open.' },
        { t: 'Slowly scan from the top of your head down to your feet. What do you notice?', p: 20 },
        { t: 'Put words to it. Warm or cool? Tight or loose? Heavy or light? Fast or slow?', p: 15 },
        { t: 'Find one spot that feels neutral or pleasant. It might be your hands, your feet, or your breath.', p: 15 },
        { t: 'Stay with that spot for a few moments. What happens as you pay attention to it?', p: 20 }
      ],
      words: ['Warm', 'Cool', 'Tight', 'Loose', 'Heavy', 'Light', 'Tingly', 'Still', 'Fast', 'Slow', 'Calm', 'Fluttery', 'Open', 'Steady']
    },
    {
      id: 'resourcing', name: 'Resourcing', tag: 'Bring to mind what strengthens you',
      what: 'A resource is anything that helps you feel better, calmer, or stronger: a person, a pet, a place, a memory, a song, or a strength you have.',
      why: 'When you think about a resource in detail, your body often responds as if it were right here. That can help you move back toward your Resilient Zone.',
      when: 'When you feel low, stressed, or just want to fill your tank.',
      steps: [
        { t: 'Think of one resource. It could be a person, pet, place, memory, or something you’re good at.' },
        { t: 'Picture it in detail. What do you see? What do you hear? Is there a smell or a texture?', p: 20 },
        { t: 'As you think about it, notice what happens inside your body.', p: 20 },
        { t: 'If you notice something pleasant or neutral, like warmth, slower breathing, or looser shoulders, stay with it.', p: 20 },
        { t: 'If something unpleasant shows up, that’s okay. Gently come back to the details of your resource.' }
      ]
    },
    {
      id: 'grounding', name: 'Grounding', tag: 'Feel what’s supporting you right now',
      what: 'Grounding means noticing how your body is held up and supported in this moment by a chair, the floor, a wall, or the ground.',
      why: 'Feeling supported in the present moment helps your nervous system register that you’re okay right here, right now.',
      when: 'When your thoughts are racing or you feel far away from your body.',
      steps: [
        { t: 'Notice whether you’re sitting, standing, or lying down.' },
        { t: 'Notice where your body touches something, like your back on a chair or your feet on the floor.', p: 15 },
        { t: 'Feel how that surface is holding your weight. You don’t have to hold yourself up.', p: 20 },
        { t: 'If you want, slowly press your feet into the floor or your back into the chair.', p: 15 },
        { t: 'Notice what happens inside as you feel supported.', p: 20 }
      ]
    },
    {
      id: 'gesturing', name: 'Gesturing', tag: 'Use movements that comfort you',
      what: 'Gestures are movements, like a hand on your heart, a self-hug, or open palms, that can bring comfort, confidence, or calm.',
      why: 'Your body often already knows movements that help it settle. Doing them slowly and on purpose can shift how you feel.',
      when: 'When you need comfort or confidence, including in class or before something hard.',
      steps: [
        { t: 'Pick a gesture that feels comforting or strong. Ideas: hand on your heart, hands folded, arms wrapped around yourself, palms open.' },
        { t: 'Make that gesture slowly.', p: 10 },
        { t: 'Repeat it slowly a few more times.', p: 20 },
        { t: 'Notice what happens inside as you move.', p: 20 },
        { t: 'If it feels good, keep it in your back pocket. You can use it anywhere, quietly.' }
      ]
    },
    {
      id: 'help-now', name: 'Help Now!', tag: 'Quick ways back when you’re bumped out',
      what: 'Help Now! strategies are quick, simple actions for when you feel very high or very low and need to come back fast.',
      why: 'When you’re far outside your zone, it’s hard to think things through. Simple actions that use your senses can help your nervous system settle first.',
      when: 'When you’re overwhelmed, panicky, or totally shut down.',
      strategies: [
        'Drink a glass of water or juice slowly.',
        'Look around and name 5 things you can see. Notice their colors.',
        'Count backwards from 20.',
        'Push your hands against a wall and notice your muscles working.',
        'Notice the temperature of the air on your skin.',
        'Walk slowly and notice each step.',
        'Touch something near you. Is it rough, smooth, soft, or cool?',
        'Listen for 3 sounds, one near and one far away.',
        'Name your favorite foods, songs, or places.'
      ],
      steps: [] // built from strategies at runtime
    },
    {
      id: 'shift-stay', name: 'Shift and Stay', tag: 'Move your attention to what feels better',
      what: 'When you notice something unpleasant inside, you can shift your attention to a spot that feels neutral or better, and stay there for a while.',
      why: 'Staying with pleasant or neutral sensations helps your nervous system remember what “okay” feels like.',
      when: 'When an uncomfortable feeling is taking up all your attention.',
      steps: [
        { t: 'Notice something that feels unpleasant. You don’t need to fix it.' },
        { t: 'Look for a place that feels neutral or a little better: your hands, your feet, the back of your neck, your breath.', p: 15 },
        { t: 'Shift your attention there.', p: 10 },
        { t: 'Stay with it. What do you notice?', p: 25 },
        { t: 'Notice whether anything changes. Even small changes count.', p: 15 }
      ]
    }
  ];
  TRY.skill = function (id) {
    for (var i = 0; i < TRY.SKILLS.length; i++) if (TRY.SKILLS[i].id === id) return TRY.SKILLS[i];
    return null;
  };

  TRY.SENSATIONS = {
    unpleasant: ['Tight chest', 'Fast heartbeat', 'Shaky', 'Hot face', 'Clenched jaw', 'Stomach knots', 'Heavy', 'Numb', 'Exhausted', 'Cold hands', 'Headache', 'Restless legs'],
    neutralPleasant: ['Calm breathing', 'Loose shoulders', 'Warm', 'Steady', 'Light', 'Tingly', 'Relaxed hands', 'Grounded feet', 'Easy breath', 'Soft belly']
  };
  TRY.BUMPS = ['School', 'Friends', 'Family', 'Online', 'Sleep', 'Body / health', 'News', 'Money', 'Something else'];

  TRY.REFLECTION_PROMPTS = [
    'What is one thing that helped you today, even a little?',
    'Who is someone who makes you feel more like yourself?',
    'Describe a place where your body feels calm. What makes it that way?',
    'What’s something you’re good at that people might not know about?',
    'When did you bounce back from something hard? What helped?',
    'What does your Resilient Zone feel like in your body?',
    'What’s a song that changes your mood? What does it do for you?',
    'Write a short note to yourself for the next hard day.'
  ];

  TRY.CATEGORIES = {
    activity: [
      { id: 'art', name: 'Art' }, { id: 'music', name: 'Music' }, { id: 'dance', name: 'Dance & movement' },
      { id: 'poetry', name: 'Poetry' }, { id: 'writing', name: 'Writing' }
    ],
    resource: [
      { id: 'try', name: 'About T.R.Y.' }, { id: 'crm', name: 'CRM basics' }, { id: 'body', name: 'Your nervous system' },
      { id: 'everyday', name: 'Everyday life' }, { id: 'support', name: 'Getting support' },
      { id: 'adults', name: 'For families & mentors' }
    ]
  };
  TRY.categoryName = function (type, id) {
    var list = TRY.CATEGORIES[type] || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
    return id || '';
  };

  /* Field definitions for each content type. The admin form is generated
     from these, and the Supabase table stores the extra fields as JSON. */
  var skillOptions = [{ v: '', l: '(none)' }].concat(TRY.SKILLS.map(function (s) { return { v: s.id, l: s.name }; }));
  TRY.SCHEMAS = {
    theme: {
      label: 'Monthly theme', plural: 'Monthly themes', icon: 'sparkle',
      fields: [
        { k: 'title', label: 'Theme name', type: 'text', req: true, max: 60 },
        { k: 'month', label: 'Month', type: 'month', req: true },
        { k: 'summary', label: 'One-line summary', type: 'text', req: true, max: 140 },
        { k: 'skill', label: 'Skill of the month', type: 'select', options: skillOptions },
        { k: 'affirmation', label: 'Affirmation', type: 'text', max: 120 },
        { k: 'body', label: 'Theme guide (what to explore this month)', type: 'textarea', rows: 8 }
      ]
    },
    announcement: {
      label: 'Announcement', plural: 'Announcements', icon: 'megaphone',
      fields: [
        { k: 'title', label: 'Headline', type: 'text', req: true, max: 90 },
        { k: 'date', label: 'Date', type: 'date', req: true },
        { k: 'pinned', label: 'Pin to the top', type: 'checkbox' },
        { k: 'body', label: 'Message', type: 'textarea', rows: 6, req: true }
      ]
    },
    activity: {
      label: 'Creative activity', plural: 'Creative activities', icon: 'art',
      fields: [
        { k: 'title', label: 'Activity name', type: 'text', req: true, max: 70 },
        { k: 'category', label: 'Category', type: 'select', req: true, options: TRY.CATEGORIES.activity.map(function (c) { return { v: c.id, l: c.name }; }) },
        { k: 'summary', label: 'Short description', type: 'text', req: true, max: 140 },
        { k: 'duration', label: 'Time needed', type: 'text', placeholder: 'e.g. 15 minutes', max: 30 },
        { k: 'skill', label: 'Connected CRM skill', type: 'select', options: skillOptions },
        { k: 'materials', label: 'What you need', type: 'text', max: 140 },
        { k: 'body', label: 'Steps and instructions', type: 'textarea', rows: 10, req: true }
      ]
    },
    event: {
      label: 'Event or workshop', plural: 'Events & workshops', icon: 'calendar',
      fields: [
        { k: 'title', label: 'Event name', type: 'text', req: true, max: 80 },
        { k: 'kind', label: 'Type', type: 'select', options: [{ v: 'workshop', l: 'Wellness workshop' }, { v: 'community', l: 'Community event' }, { v: 'education', l: 'Educational initiative' }, { v: 'creative', l: 'Creative session' }] },
        { k: 'start', label: 'Starts', type: 'datetime-local', req: true },
        { k: 'end', label: 'Ends', type: 'datetime-local' },
        { k: 'format', label: 'Format', type: 'select', options: [{ v: 'In person', l: 'In person' }, { v: 'Virtual', l: 'Virtual' }, { v: 'Hybrid', l: 'Hybrid' }] },
        { k: 'location', label: 'Location or link description', type: 'text', max: 120 },
        { k: 'audience', label: 'Who it’s for', type: 'text', placeholder: 'e.g. Ages 13–18, families welcome', max: 80 },
        { k: 'summary', label: 'Short description', type: 'text', req: true, max: 160 },
        { k: 'registrationUrl', label: 'Registration link (https://)', type: 'url' },
        { k: 'body', label: 'Details', type: 'textarea', rows: 7 }
      ]
    },
    resource: {
      label: 'Educational resource', plural: 'Educational resources', icon: 'book',
      fields: [
        { k: 'title', label: 'Title', type: 'text', req: true, max: 80 },
        { k: 'category', label: 'Category', type: 'select', req: true, options: TRY.CATEGORIES.resource.map(function (c) { return { v: c.id, l: c.name }; }) },
        { k: 'summary', label: 'Short description', type: 'text', req: true, max: 160 },
        { k: 'readTime', label: 'Read time', type: 'text', placeholder: 'e.g. 3 min', max: 20 },
        { k: 'url', label: 'External link (optional, https://)', type: 'url' },
        { k: 'body', label: 'Article text', type: 'textarea', rows: 12 }
      ]
    }
  };
  TRY.TYPES = ['theme', 'announcement', 'activity', 'event', 'resource'];

  /* ---------------- Starter content ----------------
     Dates are generated relative to "today" so the demo always has
     a current theme and upcoming events. */
  TRY.buildSeed = function () {
    var now = new Date();
    function daysFromNow(n, h, m) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + n, h || 17, m || 0);
      return TRY.ymd(d) + 'T' + TRY.pad(d.getHours()) + ':' + TRY.pad(d.getMinutes());
    }
    function plusHours(local, hrs) {
      var d = new Date(local); d.setHours(d.getHours() + hrs);
      return TRY.ymd(d) + 'T' + TRY.pad(d.getHours()) + ':' + TRY.pad(d.getMinutes());
    }
    var thisMonth = TRY.ym(now);
    var nextMonth = TRY.ym(new Date(now.getFullYear(), now.getMonth() + 1, 1));
    var lastMonth = TRY.ym(new Date(now.getFullYear(), now.getMonth() - 1, 1));
    var e1 = daysFromNow(6, 16, 30), e2 = daysFromNow(13, 18, 0), e3 = daysFromNow(20, 17, 30), e4 = daysFromNow(34, 15, 0);

    var items = [
      // Themes
      {
        type: 'theme', status: 'published', title: 'Rest & Reset', month: thisMonth, skill: 'grounding',
        summary: 'Learning to slow down, feel supported, and recharge on purpose.',
        affirmation: 'I’m allowed to rest. My body knows how to reset.',
        body: 'This month is about the difference between *stopping* and *resting*.\n\nWhen life gets busy, it’s easy to stay stuck on high: rushing, scrolling, and never landing. Rest is a skill, and your nervous system can practice it.\n\n### Try this month\n- Practice **Grounding** once a day, even for 30 seconds.\n- Notice one moment each day when your body feels supported.\n- Make something in the Create section that shows what “reset” looks like to you.\n- Check in with your zone before bed for a week and see what you notice.'
      },
      {
        type: 'theme', status: 'draft', title: 'Strength in Connection', month: nextMonth, skill: 'resourcing',
        summary: 'The people, places, and memories that help us feel strong.',
        affirmation: 'I carry my people with me.',
        body: 'Next month we explore **Resourcing**: building a mental collection of the people, places, and memories that help you feel strong.\n\n- Build your personal resource kit in My Space.\n- Write or record a thank-you to someone who is a resource for you.'
      },
      {
        type: 'theme', status: 'published', title: 'Noticing Inside', month: lastMonth, skill: 'tracking',
        summary: 'Getting to know the language of your body.',
        affirmation: 'My body is always telling me something.',
        body: 'Last month we practiced **Tracking**: noticing sensations without judging them.'
      },
      // Announcements
      {
        type: 'announcement', status: 'published', title: 'Welcome, Champions of Change!', date: TRY.ymd(now), pinned: true,
        body: 'Together for Resilient Youth (T.R.Y.) built this space so you can learn how your nervous system works and practice skills that help you handle stress, together.\n\nYour check-ins and reflections stay **private on your device**. Nobody at T.R.Y. can see them.'
      },
      {
        type: 'announcement', status: 'published', title: 'This month’s theme: Rest & Reset', date: TRY.ymd(new Date(now.getFullYear(), now.getMonth(), 1)),
        body: 'Our theme this month is all about rest. Check out the Grounding skill and the creative activities that go with it.'
      },
      {
        type: 'announcement', status: 'in_review', title: 'Open mic sign-ups opening soon', date: TRY.ymd(now),
        body: 'Want to share a poem, song, or story at our next open mic? Sign-ups open next week.'
      },
      // Activities
      {
        type: 'activity', status: 'published', category: 'art', title: 'My Resource Map', duration: '20 minutes', skill: 'resourcing',
        materials: 'Paper and anything to draw with',
        summary: 'Draw a map of the people, places, and things that help you feel strong.',
        body: '- Draw a small circle in the middle of your page. That’s you.\n- Around it, draw or write your resources: people, pets, places, music, memories, things you’re good at.\n- Use colors that match how each one feels.\n- When you’re done, pick one resource and look at it for a moment. Notice what happens inside your body.\n\nThere’s no right way to do this. Stick figures count.'
      },
      {
        type: 'activity', status: 'published', category: 'music', title: 'Zone Playlists', duration: '15 minutes', skill: 'tracking',
        materials: 'Any music app',
        summary: 'Build three short playlists: one for when you’re high, one for low, one for your zone.',
        body: '- Pick 3 songs that help when you’re **stuck on high**. Often these are slower and steady.\n- Pick 3 songs that help when you’re **stuck on low**. Often these have more energy.\n- Pick 3 songs that feel like your **Resilient Zone**.\n- Next time you play one, track what you notice in your body while it plays.'
      },
      {
        type: 'activity', status: 'published', category: 'dance', title: 'Slow-Motion Gestures', duration: '5 minutes', skill: 'gesturing',
        materials: 'A little space to move',
        summary: 'Turn calming gestures into a slow, simple movement sequence.',
        body: '- Choose 3 gestures that feel good: hand on heart, arms opening wide, hands pressing together.\n- Do each one in slow motion. Count to 5 for each move.\n- Link them into a loop and repeat 3 times.\n- Stand still and notice what you feel inside.\n\nOptional: add music from your Zone Playlist.'
      },
      {
        type: 'activity', status: 'published', category: 'poetry', title: '“Where I Feel Strong” Poem', duration: '15 minutes', skill: 'resourcing',
        materials: 'Paper or notes app',
        summary: 'Write a short poem where every line starts with “I feel strong when…”',
        body: '- Start each line with: **I feel strong when…**\n- Write at least 5 lines. Use details: sounds, smells, colors, people.\n- End with a line that starts: **And in my body, I notice…**\n\nShare it in a community open mic if you want, or keep it just for you.'
      },
      {
        type: 'activity', status: 'published', category: 'writing', title: 'Letter for a Hard Day', duration: '10 minutes', skill: 'shift-stay',
        materials: 'Paper or notes app',
        summary: 'Write a letter to the version of you who’s having a rough day.',
        body: '- Write to yourself as a good friend would.\n- Remind future-you of one skill that helps (Help Now!, Grounding, a resource).\n- List 3 things that are true about you, even on hard days.\n- Keep it somewhere you can find it, like your Reflections in My Space.'
      },
      {
        type: 'activity', status: 'draft', category: 'dance', title: 'Shake It Out', duration: '3 minutes', skill: 'help-now',
        summary: 'A quick movement reset for when you’re stuck on high.',
        body: '- Shake your hands for 10 seconds.\n- Add your arms, then shoulders.\n- Slowly stop and notice.'
      },
      // Events
      {
        type: 'event', status: 'published', kind: 'workshop', title: 'Intro to the Resilient Zone', start: e1, end: plusHours(e1, 1),
        format: 'Virtual', location: 'Online. The link is sent after you register.', audience: 'Ages 13–18',
        summary: 'A beginner-friendly workshop on how your nervous system works and the three zones.',
        registrationUrl: '',
        body: 'We’ll learn what the Resilient Zone is, what happens when we get bumped out, and practice two skills together: **Tracking** and **Grounding**.\n\nCameras optional.'
      },
      {
        type: 'event', status: 'published', kind: 'creative', title: 'Open Mic: Words That Ground Us', start: e2, end: plusHours(e2, 2),
        format: 'In person', location: 'Community center (details on registration)', audience: 'Youth and families',
        summary: 'Share poetry, music, or stories about strength and resilience, or just come listen.',
        registrationUrl: '',
        body: 'Bring something you made, or just come to listen and support. Snacks provided.'
      },
      {
        type: 'event', status: 'published', kind: 'education', title: 'Family Wellness Night', start: e3, end: plusHours(e3, 1.5),
        format: 'Hybrid', location: 'In person + online', audience: 'Families, mentors, and caregivers',
        summary: 'Learn the same skills youth are practicing, so you can use a shared language at home.',
        registrationUrl: '',
        body: 'An introduction for the adults in young people’s lives: the zones, the six skills, and how to support someone who’s been bumped out of their zone.'
      },
      {
        type: 'event', status: 'draft', kind: 'workshop', title: 'Movement & Music Reset', start: e4, end: plusHours(e4, 1),
        format: 'In person', location: 'TBD', audience: 'Ages 13–18',
        summary: 'Dance, rhythm, and gesturing to explore the High and Low Zones.',
        body: 'Details coming soon.'
      },
      // Resources
      {
        type: 'resource', status: 'published', category: 'try', title: 'Who is T.R.Y.?', readTime: '2 min',
        url: 'https://try4resilience.org/about',
        summary: 'Together for Resilient Youth: who we are and what we work toward.',
        body: '**Together for Resilient Youth (T.R.Y.)** is based in Durham, North Carolina, with a North Carolina, national, and international reach.\n\nT.R.Y. uses a public-health approach to address the experiences and conditions that drive substance use, violence, and mental-health challenges, by strengthening protective factors, building resilience, and bringing communities together.\n\n### Our values\n- **Dignity:** lived experience is respected, not judged.\n- **Community Power:** solutions are strongest when they\u2019re led by the people most impacted.\n- **Healing and Resilience:** supportive relationships help families thrive across generations.\n\nT.R.Y. calls you a **Champion of Change**.'
      },
      {
        type: 'resource', status: 'published', category: 'try', title: 'LIFT Youth Health Ambassadors', readTime: '2 min',
        url: 'https://try4resilience.org/lift',
        summary: 'Lead your peers, create something that matters, and help your community stay healthy and safe.',
        body: 'LIFT is T.R.Y.\u2019s program that trains youth and adult **health ambassadors** to be trusted messengers in their communities.\n\n- Learn about health, communication, and prevention.\n- Each month, get a prevention tip and respond your way: writing, art, video, or song.\n- Share your work at a short online rally.\n- Help out in the community, with support from a mentor.\n\nThe creative activities in this app are good practice for LIFT responses.'
      },
      {
        type: 'resource', status: 'published', category: 'adults', title: 'Resilient Together: For Families', readTime: '1 min',
        url: 'https://try4resilience.org/resilient-together',
        summary: 'A T.R.Y. space for families to connect with each other and share their experience.',
        body: 'Resilient Together helps families connect with other families, and with youth and community members, to share what they\u2019ve been through and support one another.'
      },
      {
        type: 'resource', status: 'published', category: 'crm', title: 'What is the Community Resiliency Model?', readTime: '3 min',
        url: 'https://www.traumaresourceinstitute.com',
        summary: 'Where these skills come from and why they’re built around your body.',
        body: 'The **Community Resiliency Model (CRM)** was developed by the Trauma Resource Institute. It teaches simple, body-based wellness skills that anyone can learn and share with friends, family, and community.\n\nCRM focuses on the **nervous system**, the part of you that reacts to stress automatically, before you even think. Instead of asking “what’s wrong with me?”, CRM asks “what is my body doing, and what helps it settle?”\n\n### The big ideas\n- Stress reactions are **biology, not weakness**.\n- Everyone has a **Resilient Zone**, a range where you can handle life’s ups and downs.\n- Stress can bump you into the **High Zone** or **Low Zone**.\n- Six simple skills can help you come back.'
      },
      {
        type: 'resource', status: 'published', category: 'body', title: 'Your Body’s Alarm System', readTime: '4 min',
        summary: 'Why your heart races before a test, and why that’s your body trying to help.',
        body: 'Your nervous system is always scanning for safety. When it senses danger, real or not, it hits the **gas pedal**: heart speeds up, muscles tense, breathing gets fast. That’s great for running from danger, less great for a math test.\n\nWhen things feel overwhelming, it can also hit the **brakes** hard: you feel numb, heavy, or shut down.\n\nNeither reaction means you’re broken. Your body is doing its job. The skills in this app help you notice what’s happening and help your body find balance again.'
      },
      {
        type: 'resource', status: 'published', category: 'everyday', title: 'Using the Skills at School or Work', readTime: '3 min',
        summary: 'Quiet ways to practice that no one will notice.',
        body: '- **Grounding:** feel your feet on the floor and your back against the chair.\n- **Gesturing:** rest a hand on your arm or chest, or press your fingertips together.\n- **Help Now!:** take a sip of water, count backwards, or name colors you can see.\n- **Tracking:** notice one neutral spot in your body, like your hands.\n\nNone of these need words, apps, or permission.'
      },
      {
        type: 'resource', status: 'published', category: 'support', title: 'When the Skills Aren’t Enough', readTime: '2 min',
        summary: 'Skills help, but some things are too heavy to carry alone.',
        body: 'Wellness skills are tools. They are **not** a replacement for help from people.\n\nIf you’re feeling unsafe, thinking about hurting yourself, or something is happening that isn’t okay, please reach out to a trusted adult or a crisis line. You can find these anytime under **Get support** at the top of the app.\n\nAsking for help is a strength. It’s also a form of resourcing.'
      },
      {
        type: 'resource', status: 'in_review', category: 'adults', title: 'Supporting a Young Person Who’s Bumped Out', readTime: '5 min',
        summary: 'For parents, mentors, and caregivers: how to help without taking over.',
        body: '- Stay calm yourself. Your nervous system affects theirs.\n- Don’t ask “why” right away. Try “what do you notice?”\n- Offer a Help Now! strategy, like water or a short walk.\n- Follow up later when they’re back in their zone.'
      }
    ];

    var stamp = new Date().toISOString();
    return items.map(function (it) {
      it.id = TRY.uid();
      it.createdAt = stamp;
      it.updatedAt = stamp;
      it.createdBy = 'Starter content';
      it.sample = true;
      if (it.status === 'published') it.publishedAt = stamp;
      return it;
    });
  };
})(window.TRY);
