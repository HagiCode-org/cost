# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, confirmed as equally weighted:

- **Individual workers and developers** (primary self-test use). They arrive curious or a little anxious about Agent-era AI and want a quick answer to "does me + AI add up to two or more people?". They finish in a few minutes and may share the link with colleagues or friends.
- **Team leads and managers.** They use the same estimate to reason about what adopting AI agents costs against fully loaded labor cost, for budget discussions.

Visitors come in many languages and regions (see Capabilities and Constraints).

## Product Purpose

An interactive calculator for the Agent era (site name: 我会被AI替代吗, "Will I be replaced by AI?"). The visitor enters annual salary (CNY, USD, EUR, JPY, KRW, GBP, HKD or TWD), a nearby city tier, a job role, the model they use most, a self-estimated efficiency multiplier, and daily token usage in M. The site returns:

- an equivalent-headcount result for "you + AI";
- annual AI cost compared with the employer's fully loaded annual cost, with the ratio;
- the maximum token budget that cost allows for the chosen model and pricing basis;
- special titles unlocked by the inputs and results;
- a Hagicode boost comparison (before and after Hagicode parallel sessions).

Success: the visitor understands the leverage of their own AI usage, finds the result worth sharing, and gets to know HagiCode.

## Positioning

A light, shareable interactive tool that doubles as brand reach for HagiCode. It is not a rigorous financial-planning product. Its mechanism is the combination of a visitor's own subjective efficiency multiplier and token usage with official model pricing, expressed as "how many people is you + AI".

## Operating Context

- Lives at cost.hagicode.com as one page, with 10 languages and light and dark themes.
- Visitors reach it by direct link or by a shared link that carries language and theme.
- Built with HagiCode (the site states this in its header) and linked to the HagiCode site, docs and Docker Compose Builder.
- Published as a static build to GitHub Pages and Alibaba Cloud ESA from the `main` branch; source of truth is the NAS hub.

## Capabilities and Constraints

- **Browser-only calculation.** All numbers come from the visitor's own inputs and are computed in the browser. No income amount, URL, free text or token count is ever sent to analytics. PostHog receives only three events: `assessment_completed`, `assessment_shared`, `boost_cta_clicked` (source of truth: `src/lib/posthog-events.ts`).
- **Static site.** Astro static output with one React island; no application server may be added. Initial render must stay deterministic (default locale, light theme, default form values), with URL, stored, browser-language, theme and region preferences applied after hydration.
- **Internationalization.** 10 locales: en-US (base), zh-CN (default), zh-Hant, ja-JP, ko-KR, de-DE, fr-FR, es-ES, pt-BR, ru-RU. All user-facing copy goes through `hagi18n` and `src/i18n/locales/<locale>/translation.yml`.
- **Themes.** Light and dark.
- **Currency.** Salary input and results are shown in CNY, USD, EUR, JPY, KRW, GBP, HKD or TWD. Each is converted to CNY at a fixed in-product rate (`exchangeRatesToCny` in `pricing-data.ts`) that is disclosed to the visitor. Model prices stay in their native currency (USD or CNY).
- **Pricing.** Model pricing and its source links are shown to the visitor (data in `src/features/income-token/content/pricing-data.ts`).
- **Tone of results.** Results and titles are subjective estimates with an entertaining, reference-only character. They must not read as a real prediction of anyone's career or as financial or HR advice.
- **Shareable links** carry language and theme.
- Generated SEO files (`robots.txt`, sitemap, RSS, favicon) come from `@hagicode/hagilight`; `public/llms.txt` is hand-written.

## Brand Commitments

- The site is part of the HagiCode family and credits HagiCode ("Powered by hagicode.com", "built with HagiCode").
- Existing site name 我会被AI替代吗 and tagline 算一算，Agent 时代，你会不会被淘汰。 in zh-CN. Other locales carry localized equivalents.
- Open question: the README title says "AI 应用成本评估" and the repo description says "modeling how AI agent adoption changes role and workflow cost structures". The product has not confirmed which framing (personal self-test or cost model) leads in future copy.

## Evidence on Hand

- Working calculator with unit tests for calculation, pricing data, titles, share copy and SEO (`src/features/income-token/`).
- Official-pricing data with source links (`pricing-data.ts`); seven special titles with explicit threshold rules (`title-definitions.ts`).
- Absent and not to be fabricated: user testimonials, usage numbers, customer logos, benchmarks, validation of the efficiency model against real outcomes, and any pricing or licensing claim for HagiCode itself.

## Product Principles

1. **Your numbers stay yours.** Calculation stays in the browser and analytics never carry what the visitor typed.
2. **Playful, not prophetic.** Keep the result an honest subjective estimate; never present it as a verdict on a real person's job.
3. **Show the working.** Inputs, formulas, pricing sources and the exchange rate stay visible so a result can be checked and challenged.
4. **Fast to a result, easy to share.** A first-time visitor reaches a result in minutes and can pass it on in one action.
5. **Every language is a first-class visitor.** Copy, units, currency and layout work in all 10 locales, not only the default.

## Accessibility & Inclusion

No product-specific standard has been confirmed. Existing commitments in code: a skip-to-content link, labelled controls and share action, and a language selector. Treat a named standard (such as WCAG 2.2 AA) as an open decision.
