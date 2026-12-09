"""Content of the static inner pages.

Each page is a dict: slug, title, desc, hero (html), body (list of html sections).
The components (c.hero, c.cards, c.plans ...) live in tools/build.py.
source.json holds the text parsed from cieden.com; FAQs and price packages come from it.
Text between *asterisks* in a heading is shown in the lighter grey.
"""
import json
from pathlib import Path

SRC = json.loads((Path(__file__).parent / 'source.json').read_text())
L = 'assets/home-b/work/layers/'


LABELS = {'ai': 'AI', 'saas': 'SaaS', 'ux/ui essentials': 'UX/UI essentials', 'generative ui': 'Generative UI', 'fixing bad ux': 'Fixing bad UX', 'how-tos': 'How-tos'}


def lbl(t):
    return LABELS.get(t, t[0].upper() + t[1:])


def src_faq(key, n=6):
    return [(f['q'], f['a']) for f in SRC[key]['faq'][:n]]


def src_plans(key):
    return SRC[key]['packages']


TEAM_RATES = [
    dict(name='Project-based', label='Starting at', price='$50 / hour', notes=['USA/Canada designers from $80/hour'],
         desc='You hand us the whole project, from planning to delivery. We own the deliverables and the deadlines.',
         items=['one team from discovery to handoff', 'research-backed design decisions', 'transparent billing and weekly progress', 'design files you own, plus next-step advice']),
    dict(name='Team extension', label='Starting at', price='$7,200 / month', notes=['per person · USA/Canada from $11,520'],
         desc='Our specialists join your team to close a skill gap or add capacity. Hourly pricing is available.',
         items=['designers who work like your in-house crew', 'scale the team up or down month to month', 'regular check-ins and strategy alignment', 'access to our whole design practice']),
    dict(name='Build-operate-transfer', label='Starting at', price='$25,000', notes=['per person'],
         desc='We recruit, onboard and run a team for your product, then transfer it to you.',
         items=['a team recruited and trained for you', 'day-to-day management handled by us', 'regular check-ins so you stay in the loop', 'a smooth move to your payroll or EOR']),
]

HIRE_STEPS = [('Tell us who you need', 'A 30-minute call about your product, team and the role. We agree on level, skills and time zone overlap.'),
              ('Meet 2–3 candidates', 'Within 5–7 days you get profiles and portfolios. You interview the people you like.'),
              ('Start with a trial', 'The first two weeks are a trial. If the fit is wrong, we replace the person at no cost.'),
              ('Scale as you go', 'Add people, change roles or pause with a month’s notice. A design lead checks quality throughout.')]


def pages(c):
    P = []

    def add(slug, title, desc, hero, *body, active=None):
        d = dict(slug=slug, title=title, desc=desc, hero=hero, body=list(body))
        if active:
            d['active'] = active
        P.append(d)

    svc = ('Services', None)
    sol = ('Solutions', None)

    # ================================================================ SERVICES
    add('ux-ui-design', 'UX/UI design services', SRC['design']['meta'],
        c.hero('UX/UI design *for complex B2B products*', 'Research, interaction design, prototypes and design systems for SaaS and enterprise software. Your developers get files they can build from.',
               crumbs=[svc, ('UX/UI design', None)], facts=[('Client satisfaction', '98%'), ('Years on complex UX', '9'), ('B2B & SaaS projects', '200+'), ('Clutch', '45 five-star reviews')],
               media=c.media_layer(L + 'way2b1-bg.webp', L + 'way2b1-ui.webp', 'Way2B1 requests table')),
        c.cards('What we *design for you*', [
            ('User research and discovery', 'Before any screens are designed, we learn what your users need and how they work today.', 'search'),
            ('UX and interface design', 'Flows that plan for what people need to do, what they might get wrong and what they expect next.', 'layout'),
            ('Clickable prototypes', 'See how the product works before paying for development. Test it with real users.', 'cursor'),
            ('Design systems', 'Components, tokens and rules that keep a growing interface consistent and fast to build.', 'grid'),
            ('Documentation and dev support', 'Specs for every state and edge case, and a designer available while your team builds.', 'doc'),
            ('AI features', 'Where AI helps your users, how it shows its work, and how people stay in control.', 'spark')]),
        c.plans('Start with *a fixed-price phase*', src_plans('design'), 'Every project starts with a phase you can review before committing to the next one.'),
        c.cases(['foqal', 'way2b1', 'sitenna', 'lykon']),
        c.quote('Cieden’s detailed, clearly articulated design facilitated seamless, efficient, and engaged product development. The team actively participates in the creative process and welcomes feedback.', 'Simran Butalia', 'VP Engineering, BeBop Technology', 'assets/home-b/reviews/simran.webp'),
        c.faq('Questions about *UX/UI design*', src_faq('design')))

    add('ux-consulting', 'UX consulting services', SRC['ux-consulting-services']['meta'],
        c.hero('UX consulting *for teams that need answers fast*', 'A senior designer looks at your product, data and users, then tells you what to fix first and why. No long contracts, direct access to experts.',
               crumbs=[svc, ('UX consulting', None)], facts=[('First findings', 'in 1 week'), ('Engagement', 'from 2 weeks'), ('Who you work with', 'Senior leads')]),
        c.cards('Why teams *bring us in*', [
            ('Complex, data-heavy workflows', 'We simplify the screens people use all day: tables, filters, approvals, dashboards.', 'flow'),
            ('Design driven by ROI', 'Every recommendation is tied to a metric you care about: activation, retention, time on task.', 'chart'),
            ('Rapid validation with AI prototypes', 'We test risky ideas with working prototypes, not slides.', 'bolt'),
            ('Flexible pricing, direct experts', 'You talk to the people who do the work, and pay for the time you need.', 'users')]),
        c.cards('Test the partnership *with a pilot project*', [
            ('UX audit', 'Find the leaks in your funnel. We review the product and show where users get stuck, with a prioritized list of fixes.', 'search', ('About the UX audit', 'ux-audit.html')),
            ('User research and testing', 'Validate before you build. We recruit real users and test your critical hypotheses.', 'users', ('About UX strategy', 'ux-strategy.html')),
            ('AI strategy consulting', 'Find where AI solves a real problem in your product, and how to ship it safely.', 'spark', ('About AI strategy', 'ai-strategy-consulting.html'))]),
        c.cases(['lykon', 'sitenna']),
        c.faq('Questions about *UX consulting*', src_faq('ux-consulting-services')))

    add('ux-strategy', 'UX strategy agency', SRC['ux-strategy-agency']['meta'],
        c.hero('UX strategy *before you spend on development*', 'Research, concepts and tests that show what users want, what to build first and what to leave out.',
               crumbs=[svc, ('UX strategy', None)], facts=[('Phases', '4'), ('Typical length', '4–8 weeks'), ('You leave with', 'Tested roadmap')]),
        c.pains('Sounds *familiar?*', [(t, '', i) for t, i in zip(SRC['ux-strategy-agency']['pains'], ['map', 'users', 'search', 'layers', 'shield'])]),
        c.steps('From idea *to a product users need*', [
            ('Research & market analysis', 'User interviews, competitor review and market sizing: who you solve for and what the landscape looks like.'),
            ('Concept exploration', 'Several concepts, from flows to UI direction. You see the options side by side.'),
            ('Prototyping & testing', 'A clickable prototype in front of real users. We watch where they hesitate.'),
            ('Roadmap', 'What worked, why, and what comes next: flows, priorities and a plan your team can build.')]),
        c.plans('Strategy *packages*', src_plans('ux-strategy-agency')),
        c.cases(['sitenna', 'lykon', 'foqal']),
        c.faq('Questions about *UX strategy*', src_faq('ux-strategy-agency')))

    add('ux-audit', 'UX audit services', SRC['ux-audit-services']['meta'],
        c.hero('UX audit: *a fresh pair of eyes on your product*', 'We find where users drop off and why, then give you a prioritized list of fixes. Fixed price, ready in 5–8 days.',
               crumbs=[svc, ('UX audit', None)], facts=[('From', '$2,000'), ('Delivery', '5–8 days'), ('Format', 'Report + 1h call')]),
        c.pains('Signs you *need an audit*', [
            ('Users drop off at the worst moments', 'Sign-up, checkout or the first key task.', 'chart'), ('High traffic, low conversions', 'People arrive but don’t act.', 'target'),
            ('Your features go unused', 'You built it, nobody finds it.', 'eye'), ('Outdated design or legacy systems', 'It works, but it slows people down.', 'layers'),
            ('You’re guessing instead of knowing', 'Opinions in meetings, no evidence.', 'search')]),
        c.numlist('How the audit *works*', [
            ('Initial consultation', 'You share your concerns in a short call and we agree what to audit. You give us access to the product.'),
            ('Deep analysis', 'We examine usability, accessibility and user flows, and map the friction points that hurt conversion.'),
            ('Tests with real users', 'Moderated and unmoderated tests show where people get stuck, compared against competitors and best practice.'),
            ('Clear recommendations', 'A 1-hour call on the biggest issues, quick wins and high-impact fixes, plus a detailed report.'),
            ('Ongoing support (optional)', 'We help you ship the fixes and measure the effect on your metrics.')], 'Five steps, one owner on our side, and a report your team can act on the next morning.'),
        c.plans('Audit *packages*', src_plans('ux-audit-services')),
        c.cases(['sitenna', 'foqal']),
        c.faq('Questions about *UX audits*', src_faq('ux-audit-services')))

    add('ai-prototyping', 'AI prototyping and PoC', SRC['ai-prototyping-services']['meta'],
        c.hero('From a concept to a working *AI prototype in 2 weeks*', 'Real LLMs, voice and vision APIs in a prototype your users can try. You find out what works before you commit to a roadmap.',
               crumbs=[svc, ('AI prototyping and PoC', None)], facts=[('First prototype', '2 weeks'), ('From', '$8,000'), ('Code', 'You own it')],
               media=c.media_layer(L + 'way2b1-bg.webp', L + 'way2b1-ui.webp', 'Way2B1 AI prototype')),
        c.cards('Why traditional UX *fails for AI*', [
            ('Conversation is the design', 'Prompting and dialogue flow are core UX, not just content.', 'chat'),
            ('Multimodality changes everything', 'Voice, vision and generative UI need new interaction patterns and guardrails.', 'mic'),
            ('AI is not deterministic', 'There is no single happy path. Every answer is different, so the UI has to adapt.', 'compass'),
            ('Latency is part of the UI', '“Thinking” states and variable response times are features to design.', 'clock'),
            ('Trust through failure recovery', 'Graceful errors and self-correction can’t be shown in Figma.', 'shield'),
            ('AI UX is a blank canvas', 'There are no templates yet. Patterns come from real prototypes.', 'spark')]),
        c.cards('Move from uncertainty *to proof*', [
            ('Answer technical questions', 'Confirm that your core AI features work with real code, real models and real data.', 'code'),
            ('Unlock user insights', 'See how users react to AI’s magic moments and its failures. Find edge cases early.', 'users'),
            ('Get business clarity', 'Measure performance, API costs and speed. Leave with a data-backed go/no-go.', 'chart')]),
        c.plans('Choose your *validation goal*', [
            dict(name='Feature exploration sprint', label='From', price='$8,000', notes=['ready in 2+ weeks'], desc='Prove one critical AI feature is viable before committing development budget.',
                 items=['one AI feature in working code', 'tests with 5–8 users', 'cost and latency report']),
            dict(name='POC app', label='From', price='$16,000', notes=['ready in 4+ weeks'], desc='A working demo to secure investor or executive buy-in.',
                 items=['the core flow end to end', 'real model and data integration', 'demo-ready UI']),
            dict(name='MVP app', label='From', price='$32,000', notes=['ready in 8+ weeks'], desc='A scalable v1 for your first users.',
                 items=['production-ready architecture', 'analytics and feedback loops', 'full code handoff'])]),
        c.cards('Your *insurance policy*', [
            ('No long-term contracts', 'Pay per sprint.', 'money'), ('Working code from week 1', 'No surprises at the end.', 'code'),
            ('Exit ramps at milestones', 'Stay in control of the budget.', 'shield'), ('Full IP ownership', 'Complete code handoff.', 'check')]),
        c.cases(['way2b1', 'ai-agent-logistics', 'voice-banking', 'revvedup']),
        c.faq('Questions about *AI prototyping*', src_faq('ai-prototyping-services')))

    add('ai-strategy-consulting', 'AI strategy consulting', SRC['ai-strategy-consulting']['meta'],
        c.hero('AI strategy *that starts with your users*', 'We find where AI solves a real problem in your product, rank the opportunities and design how people will use them.',
               crumbs=[svc, ('AI strategy consulting', None)], facts=[('Workshop', '1–2 days'), ('Roadmap', 'in 3–4 weeks'), ('Focus', 'UX-first')]),
        c.pains('AI projects *that go nowhere*', [
            ('The “ask AI” button', 'A chatbot bolted onto the product that nobody uses twice.', 'chat'),
            ('The AI “science project”', 'Months of R&D with no link to a user problem or a business metric.', 'bolt'),
            ('The AI FOMO roadmap', 'Features chosen because competitors announced them.', 'map')]),
        c.cards('Design-focused *AI consulting*', [
            ('AI opportunity mapping', 'We examine your product, journeys, goals and data to find where AI adds value.', 'map'),
            ('Use case prioritization', 'Each use case is scored on user value, business impact, feasibility and risk.', 'target'),
            ('User research', 'How users understand AI, what they expect from it and where trust breaks down.', 'users'),
            ('AI journey design', 'How people discover, use, review and control AI features across the product.', 'flow'),
            ('Interaction design', 'Prompts, recommendations, conversational UI and automation with the right controls.', 'chat'),
            ('A practical roadmap', 'A phased plan with quick wins first, balancing feasibility and impact.', 'cal')]),
        c.cases(['ai-agent-logistics', 'revvedup', 'way2b1']),
        c.faq('Questions about *AI strategy*', src_faq('ai-strategy-consulting')))

    add('requirements-management', 'Requirements management services', SRC['requirements-management-services']['meta'],
        c.hero('Requirements management *without the guesswork*', 'Business analysts turn ideas and stakeholder wishes into clear, prioritized requirements, so estimates are accurate and development is calmer.',
               crumbs=[svc, ('Requirement management', None)], facts=[('Led by', 'Senior BAs'), ('Output', 'Specs & backlog'), ('Starts in', '1 week')]),
        c.pains('Common *roadblocks*', [
            ('No estimates early on', 'You have an idea but no reliable budget or timeline.', 'money'),
            ('Complex logic, many stakeholders', 'Every change costs another round of meetings.', 'users'),
            ('Requirements live in chats', 'Nobody knows which version is the current one.', 'chat')]),
        c.numlist('What we *take on*', [
            ('Requirements gathering and analysis', 'Stakeholder interviews and ideation workshops to collect business, user and functional requirements.'),
            ('Documentation', 'User stories, acceptance criteria, flows and a glossary in a format your team already uses.'),
            ('Prioritization', 'MoSCoW or ICE scoring with stakeholders, tied to business goals.'),
            ('Change control', 'A process for new requests, so scope changes are visible and estimated.'),
            ('Validation', 'Prototypes and walkthroughs that confirm requirements before development.')]),
        c.plans('How we *can work together*', TEAM_RATES),
        c.cases(['sitenna', 'custom-crm']),
        c.faq('Questions about *requirements management*', src_faq('requirements-management-services')))

    add('project-management', 'Project management services', SRC['project-management-services']['meta'],
        c.hero('Project management *that keeps design and development in step*', 'A project manager who knows design runs scope, timelines and communication, so your team can focus on the product.',
               crumbs=[svc, ('Project management', None)], facts=[('Weekly reports', 'Always'), ('Tools', 'Yours or ours'), ('Join', 'Any stage')]),
        c.cards('What you *get*', [
            ('Planning and scope', 'A plan with milestones, dependencies and risks that everyone can see.', 'cal'),
            ('Communication', 'One point of contact, regular demos and clear weekly reports.', 'chat'),
            ('Risk management', 'Issues are raised early, with options and their cost.', 'shield'),
            ('Budget control', 'Time tracking and forecasts, so there are no surprises on the invoice.', 'money')]),
        c.steps('How we *run projects*', [('Kick-off', 'Goals, roles, rituals and success metrics agreed in the first week.'), ('Plan', 'Milestones and a backlog sized with the team.'),
                                         ('Deliver', 'Sprints with demos, reviews and a visible board.'), ('Hand over', 'Documentation, retrospective and next steps.')]),
        c.cases(['foqal', 'lykon']),
        c.faq('Questions about *project management*', src_faq('project-management-services')))

    add('product-management', 'Product management services', SRC['product-management-services']['meta'],
        c.hero('Product management *for teams that move fast*', 'Product managers who set direction with data, keep the backlog honest and connect design, engineering and business.',
               crumbs=[svc, ('Product management', None)], facts=[('Discovery', 'Continuous'), ('Roadmaps', 'Outcome-based'), ('Team', 'Senior PMs')]),
        c.cards('What our PMs *do*', [
            ('Discovery', 'Interviews, analytics and experiments to decide what to build next.', 'search'),
            ('Roadmap and priorities', 'A roadmap tied to outcomes, with clear trade-offs.', 'map'),
            ('Backlog ownership', 'Well-written stories, acceptance criteria and grooming with the team.', 'doc'),
            ('Metrics', 'Product analytics set up and read every week.', 'chart'),
            ('Stakeholder alignment', 'Regular reviews so leadership, sales and the team agree on what matters.', 'users'),
            ('Launches', 'Release planning, go-to-market support and post-launch iteration.', 'bolt')]),
        c.plans('How we *can work together*', TEAM_RATES),
        c.cases(['lykon', 'way2b1']),
        c.faq('Questions about *product management*', src_faq('product-management-services')))

    def hire(slug, src, role, h1, lead, skills, facts):
        add(slug, f'Hire {role}', SRC[src]['meta'],
            c.hero(h1, lead, crumbs=[('Dedicated design team', None), (role[0].upper() + role[1:], None)], facts=facts,
                   ctas=[('Meet candidates', '#contact', 'btn btn-dark'), ('See rates', 'pricing.html', 'lnk')]),
            c.cards(f'What a {role[:-1]} *brings to your team*', skills),
            c.steps('How hiring *works*', HIRE_STEPS),
            c.plans('Rates', TEAM_RATES),
            c.cases(['sitenna', 'lykon', 'foqal', 'way2b1']),
            c.faq('Questions about *hiring*', src_faq(src)))

    hire('hire-product-designers', 'hire-product-designers', 'product designers', 'Hire product designers *who think like owners*',
         'Senior designers who join your team, learn your product and users, and take features from idea to handoff.',
         [('Optimized UX flows', 'Shorter paths to the tasks people do every day.', 'flow'), ('Data-driven decisions', 'Research and analytics behind every design choice.', 'chart'),
          ('Faster delivery', 'Specs, components and handoffs that speed up development.', 'bolt'), ('Brand and authority', 'An interface that looks as reliable as your product is.', 'heart'),
          ('Lower hiring costs', 'No recruiting, onboarding or benefits overhead.', 'money'), ('Flexibility', 'Scale up or down as your roadmap changes.', 'layers')],
         [('Start in', '5–7 days'), ('Trial', '2 weeks'), ('From', '$7,200 / month')])
    hire('hire-design-leads', 'hire-design-leads', 'design leads', 'Hire design leads *to raise the bar of your team*',
         'Experienced leads who set design direction, mentor your designers and connect design work to business goals.',
         [('Design direction', 'A clear vision and principles for the whole product.', 'compass'), ('Team growth', 'Reviews, mentoring and a skills matrix for your designers.', 'users'),
          ('Process', 'Rituals, critique and handoff that make the team faster.', 'flow'), ('Design systems', 'Governance for components and patterns as the product grows.', 'grid')],
         [('Start in', '1–2 weeks'), ('Experience', '8+ years'), ('Trial', '2 weeks')])
    hire('hire-design-strategists', 'hire-design-strategists', 'design strategists', 'Hire design strategists *to decide what to build*',
         'Strategists who connect research, market data and business goals, and turn them into a product direction your team can follow.',
         [('Research synthesis', 'Interviews, analytics and market data turned into decisions.', 'search'), ('Positioning', 'What makes your product different, and how the UX shows it.', 'target'),
          ('Opportunity mapping', 'Where to invest next, ranked by value and effort.', 'map'), ('Workshops', 'Alignment sessions that end with decisions, not notes.', 'users')],
         [('Start in', '1–2 weeks'), ('Engagement', 'Part- or full-time'), ('Trial', '2 weeks')])
    hire('hire-product-managers', 'hire-product-design-managers', 'product managers', 'Hire product managers *who speak design*',
         'PMs who own discovery and the backlog, and work closely with designers and engineers to ship the right things.',
         [('Discovery', 'Continuous research and experiments.', 'search'), ('Roadmaps', 'Outcome-based plans with clear trade-offs.', 'map'),
          ('Delivery', 'Backlog, stories and acceptance criteria.', 'doc'), ('Metrics', 'Analytics set up, read and acted on.', 'chart')],
         [('Start in', '1–2 weeks'), ('Trial', '2 weeks'), ('From', '$7,200 / month')])

    add('web-app-development', 'Web app development', SRC['web-application-development-services']['meta'],
        c.hero('Web app development, *led by design*', 'Designers and engineers work together from the first sketch, so what ships matches what was designed, and scales.',
               crumbs=[('Development', None), ('Web app development', None)], facts=[('Stack', 'React · Node · Python'), ('Approach', 'Design-led'), ('Focus', 'Complex B2B')],
               media=c.media_layer(L + 'foqal-bg.webp', L + 'foqal-ui.webp', 'Foqal conversations board')),
        c.pains('Problems *we remove*', [
            ('Endless design-dev friction', 'Designs that can’t be built, builds that don’t match designs.', 'code'),
            ('Inconsistent UX', 'Every screen built a little differently.', 'grid'),
            ('The vision-to-code mismatch', 'What ships is not what was promised.', 'eye')]),
        c.cards('Design-led development *for complex systems*', [
            ('Feasibility from day one', 'Senior designers and engineers work together from the first sketch.', 'code'),
            ('Scalable by design', 'A component system that is the single source of truth for design and code.', 'grid'),
            ('Metrics-driven partnership', 'We agree on engagement, conversion and retention targets, and staff to hit them.', 'chart')]),
        c.cards('Industries *we know*', [
            ('Healthcare', 'HIPAA-compliant platforms, clinical decision support and patient apps.', 'heart'), ('Logistics', 'Real-time tracking, route optimization and fleet management.', 'map'),
            ('MarTech', 'AdTech platforms, audience analytics and campaign automation.', 'target'), ('FinTech', 'Fraud detection, payments and wealth management.', 'money'),
            ('E-commerce', 'Custom stores, marketplace integrations and secure payments.', 'layers')]),
        c.cases(['sitenna', 'foqal', 'interior-design-pm', 'custom-crm']),
        c.faq('Questions about *development*', src_faq('web-application-development-services')))

    add('design-system-in-code', 'Design system in code', 'A design system your designers and developers share: tokens, components and documentation in Figma and in code.',
        c.hero('A design system *in code, not just in Figma*', 'Tokens, components and documentation that live in your codebase, so every new screen is faster to build and looks like the rest.',
               crumbs=[('Development', None), ('Design system in code', None)], facts=[('Audit', '1–2 weeks'), ('First components', 'in 4 weeks'), ('Frameworks', 'React · Vue · Web Components')]),
        c.pains('When you *need one*', [
            ('Every team builds its own button', 'Five shades of blue and three date pickers.', 'grid'),
            ('Design and code drift apart', 'Figma says one thing, production another.', 'eye'),
            ('New screens take too long', 'Developers rebuild the same patterns from scratch.', 'clock')]),
        c.steps('How we *build it*', [
            ('Audit', 'An inventory of the components, styles and patterns in your product today.'),
            ('Tokens', 'Colour, type, spacing and motion as design tokens, synced from Figma to code.'),
            ('Components', 'Accessible, tested components in your framework, documented in Storybook.'),
            ('Adoption', 'Migration plan, governance and training for your teams.')]),
        c.cards('What you *get*', [
            ('Figma library', 'Components with variants and properties that match the code one to one.', 'layers'),
            ('Code package', 'A versioned package your apps install and update.', 'code'),
            ('Documentation', 'Usage guidelines, do’s and don’ts and live examples.', 'book'),
            ('Accessibility', 'WCAG 2.2 AA checks built into every component.', 'shield')]),
        c.cases(['lykon', 'payroll', 'sitenna']),
        c.faq('Questions about *design systems*', [
            ('Can you build on our existing component library?', ['Yes. We audit what you have, keep what works and fill the gaps. Most teams do not need to start from scratch.']),
            ('Which frameworks do you support?', ['React is the most common. We also build for Vue, Angular and framework-agnostic Web Components.']),
            ('How long does it take?', ['A first set of foundations and core components usually takes 4–6 weeks. A full system grows with the product over several months.']),
            ('Who maintains it after launch?', ['Your team, with documentation and governance we set up together. We can also stay on as maintainers through team extension.'])]))

    add('product-explainer-videos', 'Product explainer videos', SRC['video-production-services']['meta'],
        c.hero('Product explainer videos *that make complex products clear*', 'Demo videos, onboarding series and tutorials made by a team that understands product design and your users.',
               crumbs=[('Video production', None), ('Product explainer videos', None)], facts=[('Typical length', '60–120 s'), ('Delivery', '2–4 weeks'), ('Formats', 'Demo · Onboarding · Tutorial')]),
        c.cards('What video *does for your product*', [
            ('Boost engagement', 'Show the value of a feature in seconds, where text would be skipped.', 'play'),
            ('Easier onboarding', 'Show how to use the product, step by step, inside the product.', 'flow'),
            ('Explain complex concepts', 'Visual layers, narration and motion make data and logic easy to follow.', 'layers'),
            ('A tutorial base', 'A library of short videos your support team can link to.', 'book')]),
        c.steps('Our *process*', [('Discovery', 'We learn the product, the audience and the one thing the video must achieve.'), ('Script & storyboard', 'Key scenes and words, approved before production.'),
                                  ('Production', 'Screen capture, 2D and motion graphics, voice-over and sound design.'), ('Delivery', 'Cuts for your site, product and social channels.')]),
        c.plans('Ways *to work with us*', [
            dict(name='Time & material', label='Hourly', price='$45 / hour', desc='You pay for the hours our specialists spend. Best for one-off videos.', items=['script, storyboard and edit', 'motion and 2D graphics', 'voice-over and sound']),
            dict(name='Monthly specialist', label='Monthly', price='$4,800 / month', desc='A full-time video specialist working with your team.', items=['a steady flow of videos', 'other specialists on request', 'brand consistency across videos']),
            dict(name='Video series', label='From', price='$6,000', desc='A set of onboarding or tutorial videos in one style.', items=['5–10 short videos', 'shared visual system', 'subtitles and cut-downs'])]),
        c.quote('Thanks to Cieden’s high-quality video production, we’ve seen a significant increase in user engagement.', 'Victoria Shvets', 'Digital Business Expert, Brocoders'),
        c.faq('Questions about *video*', [('How long does it take to make a video?', ['It depends on the type and complexity. A 60–90 second explainer usually takes 2–4 weeks from discovery to delivery.']),
                                         ('Do you write the script?', ['Yes. Script writing and storyboarding are part of every project, and you approve them before production starts.']),
                                         ('Can you turn an article into a video?', ['Yes. We turn long-form content into short videos that work in search, social and inside your product.'])]))

    # =============================================================== SOLUTIONS
    add('ai-native-products', 'AI-native products', SRC['ai-design-agency']['meta'],
        c.hero('AI-native products *people trust and use*', 'Copilots, generative UI, conversational and voice interfaces, designed around the work your users already do.',
               crumbs=[sol, ('AI-native products', None)], facts=[('Working prototype', 'in 2 weeks'), ('Scope', 'Idea to MVP'), ('Models', 'Real LLMs, voice, vision')],
               media=c.media_img('assets/img/pages/cases/ai-agent-logistics.webp', 'Logistics AI agent')),
        c.cards('What *we design and build*', [
            ('Copilots and assistants', 'AI that sits next to the user, suggests and explains, and never takes control away.', 'chat'),
            ('Generative UI', 'Interfaces that assemble themselves around the task, with stable anchors people can rely on.', 'layout'),
            ('Voice interfaces', 'Switch between speaking and typing in one flow.', 'mic'),
            ('AI agents', 'Automations people can see, steer, pause and undo.', 'bolt'),
            ('Data and insights', 'Dashboards that explain the numbers, not just show them.', 'chart'),
            ('Trust and safety', 'Clear sources, confidence, error recovery and human review.', 'shield')]),
        c.steps('From idea *to AI product*', [('Strategy', 'Where AI adds real value, ranked by impact and risk.'), ('Prototype', 'Working AI prototype with real models in 2 weeks.'),
                                             ('Test', 'Real users, real outputs, measured costs.'), ('Build', 'MVP and scale with our engineers or yours.')]),
        c.cases(['way2b1', 'ai-agent-logistics', 'voice-banking', 'revvedup']),
        c.band('Not sure *where AI fits?*', 'Our AI UX concepts library shows patterns we have tested for copilots, agents and generative UI.', ('Explore AI UX concepts', 'ai-ux-concepts.html')),
        c.faq('Questions about *AI products*', src_faq('ai-design-agency')))

    add('enterprise-software', 'Enterprise software design', SRC['enterprise-ux-design']['meta'],
        c.hero('Enterprise software *people don’t have to fight*', 'Internal ERPs, CRMs, HRIS, BPM and workflow platforms, designed around roles, rules and the way work moves between people.',
               crumbs=[sol, ('Enterprise software', None)], facts=[('Built around', 'Roles and rules'), ('Legacy', 'Step-by-step redesign'), ('Adoption', 'Planned from day one')],
               media=c.media_layer(L + 'sitenna-bg.webp', L + 'sitenna-ui.webp', 'Sitenna platform')),
        c.cards('Enterprise *design services*', [
            ('New enterprise applications', 'Designed around business logic, user roles and operational workflows.', 'layout'),
            ('Legacy redesign', 'Modern software that keeps familiar workflows and plans change management.', 'layers'),
            ('New features', 'Automation, AI-enabled workflows and reporting, validated before build.', 'bolt'),
            ('Enterprise design systems', 'Reusable components, documentation and governance across products.', 'grid'),
            ('AI integration', 'Decision support and automation with the right controls.', 'spark')]),
        c.cards('Why enterprise UX *is different*', [
            ('Subject-matter depth', 'Complex rules need experts in the room. We work with your SMEs from day one.', 'book'),
            ('Teamwork is a must', 'Design, BA and engineering together, not in sequence.', 'users'),
            ('The bigger picture', 'Every screen is part of a process that spans teams and systems.', 'map')]),
        c.plans('How we *can work together*', TEAM_RATES),
        c.cases(['sitenna', 'custom-crm', 'enterprise-emr', 'payroll']),
        c.faq('Questions about *enterprise UX*', [(i['t'], [i['d']]) for s in SRC['enterprise-ux-design']['sections'] for i in s['items'] if i['t'].startswith(('What is', 'Enterprise applications design', 'Why do', 'What are the common'))]))

    add('b2b-saas', 'B2B SaaS design', SRC['saas-design-agency']['meta'],
        c.hero('B2B SaaS products *from MVP to scale*', 'Research, prototypes and UX/UI for customer-facing platforms that need to win trials, onboard fast and grow with their customers.',
               crumbs=[sol, ('B2B SaaS products', None)], facts=[('B2B & SaaS projects', '200+'), ('MVP', 'in 8–12 weeks'), ('Scale', 'Design systems')],
               media=c.media_layer(L + 'foqal-bg.webp', L + 'foqal-ui.webp', 'Foqal board')),
        c.cards('How we *help SaaS teams*', [
            ('Guiding startups', 'Rapid prototypes, MVP and PoC design on a startup budget.', 'bolt'),
            ('Redesign for established products', 'Incremental redesign that modernizes without breaking familiar workflows.', 'layers'),
            ('Scaling bottlenecks', 'Find the UX limits on growth: onboarding, permissions, settings, billing.', 'chart'),
            ('A unique identity', 'Positioning translated into a recognizable product experience.', 'heart')]),
        c.steps('SaaS design *in five stages*', [('Research', 'Users, competitors and your data.'), ('Ideation', 'Concepts for the flows that matter most.'), ('Prototype & test', 'Clickable prototypes with real users.'), ('UX/UI & launch', 'Final design, specs and support while you build.')]),
        c.cases(['foqal', 'revvedup', 'sitenna', 'ai-email-assistant']),
        c.quote('Working with the design team has been an absolute pleasure.', 'Sitenna team', 'Telecom site acquisition platform'),
        c.faq('Questions about *SaaS design*', src_faq('saas-design-agency')))

    add('erp', 'ERP software design', SRC['erp-software-design-services']['meta'],
        c.hero('ERP software *as clear as your favourite app*', 'Clean interfaces, personalized workflows and embedded analytics for custom ERP modules.',
               crumbs=[sol, ('ERP', None)], facts=[('Modules', 'Finance · HR · Supply chain'), ('Approach', 'Role-based'), ('Steps', '5')]),
        c.pains('ERP problems *we solve*', [
            ('System complexity', 'Too many features on every screen. We focus each role on what it needs.', 'layers'),
            ('Poor integration', 'Third-party systems that break workflows. We unify the interface.', 'puzzle'),
            ('Rigid legacy systems', 'Hard to update. We research the pain points and modernize step by step.', 'clock'),
            ('Weak data protection', 'Roles, permissions and audit trails designed in from the start.', 'shield')]),
        c.cards('Principles *we design by*', [
            ('Made for your industry', 'Terms, rules and flows from your domain.', 'target'), ('Ready to scale', 'Modules and components that grow with the business.', 'grid'),
            ('Simple, clear interfaces', 'Fewer clicks for the tasks done 100 times a day.', 'cursor'), ('Embedded analytics', 'Data where the decision is made.', 'chart'),
            ('Data visualization', 'Charts and tables that are easy to scan and compare.', 'layout'), ('Personalization', 'Dashboards and shortcuts for each role.', 'users')]),
        c.steps('ERP design *in 5 steps*', [('Research and discovery', 'Stakeholders, users and processes.'), ('Ideation', 'Concepts for key modules.'), ('Prototypes and tests', 'Validated with real users.'), ('UX/UI and launch', 'Final design and dev support.')]),
        c.cases(['sitenna', 'payroll', 'custom-crm']),
        c.faq('Questions about *ERP design*', src_faq('erp-software-design-services')))

    # ================================================================ COMPANY
    add('about', 'About us', SRC['about']['meta'],
        c.hero('A design and engineering team *for complex software*', 'Founded by siblings Yuriy and Iryna Mykhasyak, Cieden brings designers, business analysts, product managers and engineers into one team for B2B products.',
               crumbs=[('Company', None), ('About us', None)], facts=[('Client satisfaction', '98%'), ('Team', '50+ people'), ('Projects delivered', '200+'), ('Clutch', '45 five-star reviews')],
               media=c.media_img('assets/img/pages/case-lykon/screens.webp', 'Lykon app screens')),
        c.stats([('98%', 'satisfied customers'), ('50+', 'designers, analysts, PMs and engineers'), ('200+', 'projects delivered'), ('30 h', 'of focused work per person each week')], 'A few *facts*'),
        c.cards('How *we work*', [
            ('Research before pixels', 'We study your product, users and data before the first call ends.', 'search'),
            ('One team, many skills', 'Design, BA, PM and engineering together, not handed between vendors.', 'users'),
            ('Measured by outcomes', 'We agree metrics up front and report against them.', 'chart'),
            ('Long-term partners', 'Most clients stay with us for years, not projects.', 'heart')]),
        c.quote('They’ve always been professional and timely in their responses. The team also used their own network to collect feedback and other perspectives, which greatly extended the insights.', 'Nuno Umbelino', 'Former CPO, Lykon'),
        c.band('Join *the team*', 'We are always looking for designers, analysts and engineers who like hard problems.', ('See open positions', 'careers.html')),
        c.faq('Questions about *Cieden*', src_faq('about', 7)))

    jobs = [('AI Design Engineer (Middle)', 'Design · Remote / Lviv'), ('UX Designer (AI-native / Design Engineer)', 'Design · Remote / Lviv'),
            ('Partnerships & Account Management Lead', 'Business · Remote'), ('Outbound GTM Manager', 'Marketing · Remote')]
    job_list = ''.join(f'<a class="pg-job" href="mailto:hr@cieden.com?subject={t}" data-q><h3>{t}</h3><span>{m}</span><span class="go" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M4 10h12M11 5l5 5-5 5"/></svg></span></a>' for t, m in jobs)
    add('careers', 'Careers', 'Join Cieden: open positions for designers, design engineers and business roles.',
        c.hero('Do the best work *of your career*', 'Hard problems in B2B and AI products, a team that reviews each other’s work, and time to learn.',
               crumbs=[('Company', None), ('Careers', None)], facts=[('Open roles', str(len(jobs))), ('Office', 'Lviv, Ukraine'), ('Format', 'Hybrid / remote')],
               ctas=[('See open positions', '#jobs', 'btn btn-dark'), ('About us', 'about.html', 'lnk')]),
        c.sec(c.head('Open *positions*') + f'<div class="pg-jobs">{job_list}</div>', id_='jobs'),
        c.cards('Everything you need *to grow*', [
            ('Environment', 'A homey office in the centre of Lviv with flexible seats: standing, sitting and pillow chairs.', 'heart'),
            ('Community', 'Design reviews and brainstorms together, and celebrations for every milestone, even Fridays.', 'users'),
            ('Education', 'A library of design and business books, workshops and a skills matrix that shows your next step.', 'book'),
            ('Health', 'Sports activities like tennis and yoga, and medical insurance.', 'shield')]),
        c.band('No position *fits your talents?*', 'Tell us what you do best. We keep a list of people we would love to work with.', ('Write to hr@cieden.com', 'mailto:hr@cieden.com')))

    add('contact', 'Contact us', SRC['contact']['meta'],
        c.hero('Let’s talk *about your product*', 'Tell us what you are building or fixing. We reply within 24 hours and come to the first call with questions and a possible first phase.',
               crumbs=[('Contact', None)], facts=[('Reply', 'within 24 hours'), ('Email', 'hello@cieden.com'), ('Phone', '1 (888) 816-6350'), ('Office', 'Lviv, Ukraine')],
               ctas=[('Fill in the form', '#contact', 'btn btn-dark'), ('Estimate your project', 'pricing-calculator.html', 'lnk')]))

    pp = SRC['privacy-policy']['sections']
    prose = ''.join(f'<h2>{c.E(s["h"])}</h2><p>{c.E(s["intro"])}</p>' for s in pp if s['h'])
    add('privacy-policy', 'Privacy policy', SRC['privacy-policy']['meta'],
        c.hero('Privacy *policy*', 'How we collect, use and protect the information you share with us on this website.', crumbs=[('Privacy policy', None)], ctas=[]),
        c.sec(f'<div class="pg-prose pg-legal">{prose}</div>'))

    # ================================================================ PRICING
    add('pricing', 'Pricing models', SRC['pricing-models']['meta'],
        c.hero('Plans *and rates*', SRC['pricing-models']['lead2'], crumbs=[('Pricing', None)], facts=[('Hourly from', '$50'), ('Monthly from', '$7,200'), ('UX audit from', '$2,000')],
               ctas=[('Estimate your project', 'pricing-calculator.html', 'btn btn-dark'), ('Book a call', '#contact', 'lnk')]),
        c.plans('Engagement *models*', TEAM_RATES),
        c.cards('Fixed-price *starting points*', [
            ('UX audit', 'A detailed report with actionable insights to improve satisfaction and performance. From $2,000.', 'search', ('About the UX audit', 'ux-audit.html')),
            ('Project scoping', 'A clear scope and realistic roadmap before design or development begins. From $3,500.', 'map', ('About requirements', 'requirements-management.html')),
            ('Design sprint', 'Two weeks to develop solutions, build prototypes and test them with real users. From $7,000.', 'bolt', ('About UX strategy', 'ux-strategy.html')),
            ('AI prototype', 'A working AI feature with real models, tested with users. From $8,000.', 'spark', ('About AI prototyping', 'ai-prototyping.html'))]),
        c.band('Get an estimate *in 60 seconds*', 'Answer five questions and see a cost range, a timeline and the team your project needs.', ('Open the calculator', 'pricing-calculator.html')),
        c.faq('Questions about *pricing*', src_faq('pricing-models')))

    def opts(name, items, kind='radio'):
        out = ''
        for i, (label, data) in enumerate(items):
            attrs = ' '.join(f'data-{k}="{v}"' for k, v in data.items())
            chk = ' checked' if i == 0 and kind == 'radio' else ''
            out += f'<label><input type="{kind}" name="{name}" value="{label}" {attrs}{chk}><span>{label}</span></label>'
        return f'<div class="calc-opts">{out}</div>'
    q = [('What are we building?', 'Pick the closest one.', 'type', [('Web app', {'w': 10}), ('Mobile app', {'w': 9}), ('Web + mobile', {'w': 15}), ('AI feature or agent', {'w': 8}), ('Website', {'w': 5})]),
         ('How big is it?', 'Roughly how many unique screens or flows.', 'size', [('Small (up to 15 screens)', {'k': .7}), ('Medium (15–40)', {'k': 1}), ('Large (40–100)', {'k': 1.8}), ('Very large (100+)', {'k': 2.8})]),
         ('Where are you now?', 'We start from what you already have.', 'stage', [('Just an idea', {'k': 1.15}), ('Have a prototype or MVP', {'k': 1}), ('Redesigning a live product', {'k': 1.1})]),
         ('How fast do you need it?', 'A bigger team gets there sooner.', 'speed', [('Standard pace', {'k': 1, 't': 1, 'team': '2–3 people'}), ('Faster', {'k': 1.6, 't': 1.5, 'team': '4–5 people'}), ('As fast as possible', {'k': 2.2, 't': 2, 'team': '6+ people'})])]
    fs = ''.join(f'<fieldset class="calc-q" data-q><legend>{t}<span>{h}</span></legend>{opts(n, it)}</fieldset>' for t, h, n, it in q)
    fs += ('<fieldset class="calc-q" data-q><legend>Anything else?<span>Optional, pick any.</span></legend>' +
           opts('extra', [('User research', {'c': 6000}), ('Design system', {'c': 12000}), ('Development', {'c': 40000}), ('Explainer video', {'c': 6000})], 'checkbox') + '</fieldset>')
    out = ('<aside class="calc-out" data-q><small>Estimated cost</small><b data-o="range">—</b>'
           '<ul><li>Timeline <b data-o="weeks">—</b></li><li>Team <b data-o="team">—</b></li><li>Suggested model <b data-o="model">—</b></li></ul>'
           '<p>A rough range based on similar projects. We confirm the scope and price after a 30-minute call.</p>'
           '<a class="btn" data-o="mail" href="#contact">Send me this estimate' + c.ARROW + '</a></aside>')
    add('pricing-calculator', 'Pricing calculator', SRC['project-cost-calculator']['meta'],
        c.hero('What could *your project cost?*', 'Answer five questions. You see a price range, a timeline and the team you need, right away.', crumbs=[('Pricing', 'pricing.html'), ('Calculator', None)], ctas=[]),
        c.sec(f'<form class="calc" onsubmit="return false"><div class="calc-steps">{fs}</div>{out}</form>'),
        c.faq('Questions about *estimates*', src_faq('pricing-models')[1:4]))

    # ================================================================ LISTINGS
    def filters(gid, tags):
        b = '<button type="button" data-f="all" aria-pressed="true">All</button>' + ''.join(f'<button type="button" data-f="{t}" aria-pressed="false">{lbl(t)}</button>' for t in tags)
        return f'<div class="pg-filter" data-filter="{gid}" data-q>{b}</div>'

    cs = c.CATALOG['cases']
    ctags = sorted({t for x in cs for t in x['tags']}, key=lambda t: (t != 'ai', t))
    grid = ''.join(c.case_card(x, n % 2) for n, x in enumerate(cs))
    add('case-studies', 'Case studies', 'Case studies of B2B, SaaS, enterprise and AI products designed and built by Cieden.',
        c.hero('Case *studies*', 'Real projects and real client feedback: what we changed, how, and what it did for the business.', crumbs=[('Case studies', None)],
               facts=[('Projects delivered', '200+'), ('Client satisfaction', '98%'), ('Clutch', '45 five-star reviews')], ctas=[('Book a call', '#contact', 'btn btn-dark')]),
        f'''
  <section id="work" class="sec q-sec hb-pl pg-sec">
    <div class="wrap">{filters("cases-grid", ctags)}<div class="hb-pl-grid" id="cases-grid">{grid}</div></div>
  </section>
''', active='case-studies.html')

    def item(href, img, title, desc, meta, tags, ext=True, k=0):
        t = ''.join(f'<span>{lbl(x)}</span>' for x in tags)
        tgt = ' target="_blank" rel="noopener"' if ext else ''
        return (f'<a class="pg-item" data-q style="--k:{k}" data-tags="{",".join(tags)}" href="{href}"{tgt}><span class="pg-thumb"><img src="{img}" alt="" loading="lazy"></span>'
                f'<span class="pg-tags">{t}</span><h3>{c.E(title)}</h3><p>{c.E(desc)}</p><span class="pg-meta">{"".join("<span>%s</span>" % m for m in meta)}</span></a>')

    posts = [dict(href='blog-ai-in-ux.html', img='assets/img/pages/article/ai-in-ux-01.webp', title='AI in UX: the ultimate guide to better UX of digital products with AI',
                  desc='How AI changes human-computer interaction, what generative AI made possible, and what it means for product teams.', date='7 Dec 2026', read='30 min read', tags=['ai'], local=True),
             dict(href='how-to-hire-ux-ui-designer.html', img='assets/img/pages/blog/hire-ai-designers.webp', title='How to hire a UX/UI designer in 2027',
                  desc='Roles, levels, hiring models, portfolio review, interviews and test tasks, step by step.', date='Nov 2026', read='25 min read', tags=['design team', 'how-tos'], local=True),
             dict(href='ux-skills-matrix.html', img='assets/img/pages/case-lykon/screens.webp', title='UI/UX skills matrix to evaluate a designer’s level',
                  desc='The competency matrix we use to grow, assess and hire designers, with levels and skill groups.', date='Oct 2026', read='12 min read', tags=['design team'], local=True)] + c.CATALOG['blog']
    btags = sorted({t for x in posts for t in x['tags']}, key=lambda t: (t != 'ai', t))
    bgrid = ''.join(item(p['href'], p['img'], p['title'], p['desc'], [p['date'], p['read']], p['tags'], not p.get('local'), n % 3) for n, p in enumerate(posts))
    add('blog', 'Blog', 'Design strategies, processes and team workflows for B2B and AI products.',
        c.hero('Notes on design, *AI and product teams*', 'What we learn on client projects, written down: strategies, processes, hiring and AI in UX.', crumbs=[('Insights', None), ('Blog', None)], ctas=[]),
        c.sec(filters('blog-grid', btags) + f'<div class="pg-grid" id="blog-grid" style="--n:3;--ar:16/10">{bgrid}</div>'),
        c.band('Get new articles *by email*', 'One email a month with our newest articles and podcast episodes. No spam.', ('Subscribe', 'mailto:hello@cieden.com?subject=Subscribe')))

    pods = c.CATALOG['podcast']
    ptags = sorted({t for x in pods for t in x['tags']}, key=lambda t: (t != 'ai', t))
    pgrid = ''.join(item(p['url'], p['img'], p['title'], p['desc'], [p['date'], p['dur']], p['tags'], True, n % 3) for n, p in enumerate(pods))
    add('podcast', 'Cieden Podcast', SRC['podcast']['meta'] if SRC['podcast']['meta'] else 'Conversations with product leaders about craft, teams and AI.',
        c.hero('Cieden Podcast *for product leaders*', 'Ideas and support for silos, slow teams, weak design advocacy and AI adoption, from people who have walked the path.',
               crumbs=[('Insights', None), ('Podcast', None)], facts=[('Episodes', '25'), ('Guests from', 'Glean · Apple · Google'), ('Listen on', 'YouTube · Spotify · Apple')],
               ctas=[('Listen on YouTube', 'https://www.youtube.com/channel/UCumTngvAyap3JUSvNuxPBPg', 'btn btn-dark')]),
        c.sec(c.head('All *episodes*') + filters('pod-grid', ptags) + f'<div class="pg-grid" id="pod-grid" style="--n:3;--ar:1">{pgrid}</div>'))

    concepts = [('Thinking states', 'Show what the AI is doing while it works: steps, sources, progress. Waiting feels shorter when it is explained.', 'clock', 'latency'),
                ('Confidence cues', 'Mark how sure the model is, and let users see why. Low confidence asks for review.', 'eye', 'trust'),
                ('Editable outputs', 'Every generated result is a draft: inline edits, regenerate a part, keep the rest.', 'doc', 'control'),
                ('Source citations', 'Link every claim to the record, document or row it came from.', 'book', 'trust'),
                ('Undo for agents', 'Agents act in steps people can pause, review and roll back.', 'shield', 'control'),
                ('Prompt starters', 'Suggested prompts based on the screen and the user’s role remove the blank-box problem.', 'chat', 'conversation'),
                ('Voice and text in one flow', 'Switch between speaking and typing without losing context.', 'mic', 'conversation'),
                ('Generative dashboards', 'Ask a question, get a chart in the layout of your dashboard, pin it if useful.', 'chart', 'generative ui'),
                ('Graceful failure', 'When the model can’t help, say so, offer the manual path and learn from it.', 'compass', 'trust'),
                ('Memory controls', 'Show what the assistant remembers and let users edit or clear it.', 'layers', 'control'),
                ('Smart defaults', 'Pre-fill forms from documents and history, with every AI value highlighted.', 'bolt', 'generative ui'),
                ('Human handoff', 'One click from the AI to a person, with the whole conversation attached.', 'users', 'conversation')]
    ktags = ['trust', 'control', 'conversation', 'generative ui', 'latency']
    kgrid = ''.join(f'<article class="pg-card pg-item" data-q style="--k:{n % 3}" data-tags="{t}">{c.ic(i)}<span class="pg-tags"><span>{lbl(t)}</span></span><h3>{c.E(h)}</h3><p>{c.E(d)}</p></article>' for n, (h, d, i, t) in enumerate(concepts))
    add('ai-ux-concepts', 'AI UX concepts', 'Our vision of AI features for digital products: patterns for trust, control, conversation and generative UI.',
        c.hero('AI UX *concepts*', 'Patterns we use when we design AI features: how to show what the AI is doing, keep people in control and earn their trust.',
               crumbs=[('Insights', None), ('AI UX concepts', None)], facts=[('Patterns', str(len(concepts))), ('Groups', '5'), ('Tested in', 'client projects')]),
        c.cards('Why traditional UX *fails for AI*', [
            ('Conversation is the design', 'Prompting and dialogue flow are core UX.', 'chat'), ('AI is not deterministic', 'There is no single happy path.', 'compass'),
            ('Latency is part of the UI', 'Thinking states are features to design.', 'clock'), ('Trust through failure recovery', 'Errors and self-correction decide adoption.', 'shield')]),
        c.sec(c.head('The *library*') + filters('ai-grid', ktags) + f'<div class="pg-cards" id="ai-grid">{kgrid}</div>'),
        c.band('Want these *in your product?*', 'We prototype AI features with real models in two weeks.', ('About AI prototyping', 'ai-prototyping.html')))

    # ================================================================ TOOLS
    levels = ['Junior', 'Middle', 'Senior', 'Lead']
    groups = [('Interface design', [('Web & mobile app design', 'Interfaces that solve user problems on any platform', [2, 3, 4, 4]), ('Visual design', 'Colour, type and layout for brand and usability', [2, 3, 4, 4]),
                                    ('Design systems', 'Standard components and guidelines', [1, 2, 4, 4]), ('Prototyping', 'Validate ideas and flows before development', [2, 3, 4, 4]),
                                    ('Handoff & documentation', 'Specs that developers can build from', [1, 3, 4, 4]), ('Data visualization', 'Complex information made clear', [1, 2, 3, 4]),
                                    ('Estimation & WBS', 'Time, effort and work breakdown', [1, 2, 3, 4]), ('UX writing', 'Clear, concise interface text', [1, 2, 3, 3])]),
              ('Research', [('Competitor research', 'Patterns, strengths and gaps of competitors', [2, 3, 4, 4]), ('UX audit & report', 'Usability and accessibility review', [1, 2, 4, 4]),
                            ('User research', 'Needs, behaviours and pain points', [1, 2, 3, 4]), ('Workshop facilitation', 'Sessions that end with decisions', [0, 1, 3, 4])]),
              ('Soft skills', [('English', 'Design terminology and client communication', [2, 3, 3, 4]), ('Self-management', 'Works without supervision, reports problems early', [2, 3, 4, 4]),
                               ('Presentation', 'Explains and defends design decisions', [1, 2, 3, 4]), ('Mentoring', 'Teaches others how and why', [0, 1, 3, 4])])]
    names = ['—', 'Aware', 'Practitioner', 'Advanced', 'Expert']
    rows = ''
    for g, skills in groups:
        rows += f'<tr class="grp"><th colspan="5">{g}</th></tr>'
        for s, d, v in skills:
            rows += f'<tr><th>{s}<small>{d}</small></th>' + ''.join(f'<td data-v="{x}"><i style="--v:{x}"></i><span>{names[x]}</span></td>' for x in v) + '</tr>'
    table = f'<div class="mx-wrap" data-q><table class="mx" id="mx"><thead><tr><th>Skill</th>{"".join("<th>%s</th>" % l for l in levels)}</tr></thead><tbody>{rows}</tbody></table></div>'
    add('ux-skills-matrix', 'UI/UX skills matrix', 'A UI/UX skills matrix to assess your design team’s level, plan growth and hire designers.',
        c.hero('UI/UX skills *matrix*', 'The competency matrix we use to grow, assess and hire designers. Each skill is reviewed by the person who knows it best.',
               crumbs=[('Insights', None), ('UI/UX skills matrix', None)], facts=[('Skill groups', '3'), ('Skills', str(sum(len(s) for _, s in groups))), ('Levels', '4'), ('Full review', '≈17 hours')],
               ctas=[('Get the template', 'mailto:hello@cieden.com?subject=UI%2FUX%20skills%20matrix%20template', 'btn btn-dark'), ('How to hire a designer', 'how-to-hire-ux-ui-designer.html', 'lnk')]),
        c.sec(c.head('Expected level *by role*', 'Bars show the depth expected at each level, from aware to expert. Specialities like motion or 3D are added per role.') + table),
        c.steps('How to *use the matrix*', [('Self-assessment', 'The designer rates every skill and fills in a personal profile.'), ('Reviews', 'A reviewer for each skill checks theory and real work in a short meeting.'),
                                           ('Results', 'A final meeting with feedback, a growth plan and the level reached.'), ('Repeat', 'Every 6–12 months, so growth is visible.')]),
        c.cards('Where *it helps*', [('Growth', 'A clear path from one level to the next, with training plans.', 'chart'), ('Hiring', 'Interview questions and test tasks per level, not from the internet.', 'users'),
                                     ('Team planning', 'Put the right skills on each project and see the gaps.', 'grid')]),
        c.faq('Questions about *the matrix*', src_faq('article-ui_ux-skills-matrix-template-to-evaluate-designers-level')))

    add('design-handbook', 'Enterprise App Design Handbook', 'The fundamentals of complex app design in one free guide: navigation, tables, forms, dashboards, roles and design systems.',
        c.hero('Enterprise App *Design Handbook*', 'The fundamentals of complex app design in one free guide, based on 200+ B2B projects.',
               crumbs=[('Insights', None), ('Design Handbook', None)], facts=[('Chapters', '9'), ('Pages', '120+'), ('Price', 'Free')],
               ctas=[('Get the handbook', '#get', 'btn btn-dark')], media=c.media_layer(L + 'sitenna-bg.webp', L + 'sitenna-ui.webp', 'Enterprise app example')),
        c.numlist('What’s *inside*', [('Navigation for large apps', 'Menus, workspaces and search for products with hundreds of screens.'), ('Tables and data grids', 'Sorting, filtering, bulk actions and inline editing.'),
                                     ('Forms and validation', 'Long forms people can finish without mistakes.'), ('Dashboards', 'Metrics that lead to decisions.'),
                                     ('Roles and permissions', 'One product, many roles, no confusion.'), ('Notifications and workflows', 'Approvals, handoffs and statuses.'),
                                     ('Design systems', 'Components and governance for enterprise scale.'), ('AI in enterprise apps', 'Copilots, agents and trust.'),
                                     ('Change management', 'Redesign without losing your users.')], 'Nine chapters, each with patterns, examples and checklists you can use tomorrow.'),
        c.sec('<div class="pg-band" data-q id="get"><h2 class="h2">Get the handbook <span class="q-dim">free</span></h2><div><p>Leave your work email and we will send you the PDF.</p>'
              '<form class="pg-sub" data-subject="Enterprise App Design Handbook" novalidate><input type="email" placeholder="you@company.com" aria-label="Work email" required>'
              f'<button class="btn" type="submit">Send me the handbook{c.ARROW}</button></form></div></div>'),
        c.cases(['sitenna', 'custom-crm']))

    return P
