# Yuki's Discord Portfolio

A portfolio repository for presenting my Discord community and server work, including the systems behind community setup, moderation, permissions, onboarding and day-to-day operations.

> **Status:** Portfolio project. Check the repository source for the current implementation; this README does not claim a live deployment or feature that has not been verified.

## Focus areas

- **Server architecture:** categories, channels, roles and permission boundaries.
- **Community onboarding:** welcome flows, rules, self-roles and member guidance.
- **Moderation systems:** staff workflows, logging, reports and escalation paths.
- **Automation:** bots, tickets, embeds, webhooks and repetitive task reduction.
- **Operations:** documentation, configuration review, testing and handover.

## Related work

- [Simply Management](https://github.com/YukiShinobi/SIMPLYMANAGEMENT-WEBSITE) — services for creators, brands and online communities.
- [Alr-Sirr 3.0](https://github.com/YukiShinobi/Alr-Sirr-3.0) — a themed Discord roleplay and progression bot project.
- [Moderation Console](https://github.com/YukiShinobi/moderation-console) — a focused moderation case-management model.
- [Plugin Control Panel](https://github.com/YukiShinobi/plugin-control-panel) — an operator-facing view of Minecraft server configuration.

## Working principles

1. Keep permissions explicit and follow least privilege.
2. Make onboarding clear for new members and staff.
3. Keep moderation actions reviewable and documented.
4. Test configuration and automation before using them in a live community.
5. Document what is implemented, what is planned and what requires external setup.

## About

Built by [YukiShinobi](https://github.com/YukiShinobi). For business/community service enquiries, see [Simply Management](https://github.com/YukiShinobi/SIMPLYMANAGEMENT-WEBSITE).

---

*Updated: October 2026. Documentation-only update; no application code or deployment settings changed.*

## View the portfolio locally

Run `python -m http.server 8000 --bind 127.0.0.1` from the repository root and open http://127.0.0.1:8000. The [landing page](index.html), [project detail template](project.html), [portfolio data and navigation](portfolio.js), and [sorting visualizer](sorter/) are static source. Open a project detail and return to the index at desktop and phone widths. These are reproduction steps; the documentation review did not verify a hosted site or live Discord permissions.
