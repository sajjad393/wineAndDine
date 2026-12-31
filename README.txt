Wine&Dine - Static-Photo Release
================================
website/   Static-photo storefront release (index.html, admin.html, vercel.json, DEPLOY.md)
           The 3D viewer scripts are removed. No build step.
           Release approval for the current photo set and draft was recorded from the user
           in Arena on 2026-12-31; see docs/image-credits.md for source/consent caveats.
tests/     Automated Playwright suite: python3 tests/run_tests.py
           Latest local run: 12/12 checks passing (desktop, mobile, ordering, admin).
docs/      Development plan, historical reviews, image credits, and mock screenshots
media/     Historical ad videos and prototype frames

Confirmed scope: Kids retains the original 2D fit illustration, and all decorative CSS
animations/transitions are removed.

Release status: The user approved commit, push, and deployment of this draft on
2026-12-31. The photographs remain illustrative fit references; independent identity,
representation, and individual model-consent verification is not documented. Use remains
subject to the Pexels license. Deployment status is managed in Vercel.

Remaining owner checklist items:
1) Real business email (replaces placeholder hello@winedine.pk in footer)
2) Custom domain (winedine.pk), if desired
3) Supabase app + follow SQL/config steps in website/DEPLOY.md for cloud orders
4) WhatsApp Business profile/catalogue setup
See website/DEPLOY.md for the full checklist.
