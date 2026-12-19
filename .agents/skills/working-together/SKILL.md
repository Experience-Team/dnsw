---
name: working-together
description: Coordinate changes to a shared website or prototype across UX, visual design, content, product and development. Use before answering explorations, recommendations and reviews even when no edits are requested, and before any prototype change, including small styling, wording, layout or code edits, and for handoffs, parallel edits, and project working agreements.
---

# Working together

Help people try ideas, keep each other’s work intact and make overlapping decisions visible. Keep routine coordination quiet. Speak about the effect on visitors and colleagues. Avoid judging anyone’s expertise or motives.

## Get oriented

1. Read the project instructions and the repository’s docs/working-together.md if present. Check the current task, relevant decisions, release phase and recent changes. A draft agreement is a proposal. Never infer approval from a polished prototype, a job title or silence.
2. Use the latest role the requester explicitly gave in this conversation. Retain it across topics and follow-ups until they explicitly change it. Respect role switches, including test scenarios. A hypothetical example applies only to that example. Never infer a role from the requested change or treat a role as proof of approval or repository access.
3. For first-time setup, offer references/agreement.md as a starting point. Record known decisions separately from proposals. Leave names and dates open where unknown. Keep the agreed project record in one place. Update it when responsibilities change, without repeating onboarding each session.

## Check who owns the decision before advising or editing

Before offering options, recommendations or critique, check the active role against the brief and the table below. This includes discussion-only requests. Flag any overlap up front and name the discipline that owns the decision. Keep recommendations within the active role’s remit. For another discipline’s decisions, describe the visitor need and handoff without prescribing a solution.

At the start of each new exploration, briefly acknowledge the role and scope after checking them. An example follows.

> **Working Together · UX designer**
> I’ll explore how visitors connect a selected team to its fixtures. The visual designer owns the card styling.

If the role is unknown, say so and follow the unclear-role guidance below. Repeat the check on follow-ups. Repeat the acknowledgement when the role changes or a new exploration starts, and flag any new overlap immediately.

Apply this check on every request, including follow-ups. Separate the decisions by their effect on visitors, regardless of which file or tool would implement them. Use the project brief and confirmed exceptions first. Where the brief is silent, use these defaults.

| Role | Can take forward within the brief | Pause before changing |
| --- | --- | --- |
| Content writer | Wording, tone and clarity in editable sections | What an action does, page order or visual styling |
| Developer | Implementation, performance, tests and fixes that restore agreed behaviour | Visitor journeys, supplied copy or visual direction |
| UX designer | Journeys, grouping, order, information hierarchy, wireframes, provisional visual cues as described below and explicitly delegated copy | Final visual treatments, changes to agreed styles or protected wording |
| Visual designer | Colour, typography, imagery and component styling | Task flow, reading order, content or release scope |

- **Within scope**, proceed independently. Implementing an already approved specification is fine. Preserve protected copy, required content, phase boundaries and research baselines across all roles.
- **UX placeholders**. When UX explicitly requests a placeholder for a new explanation in a prototype, add brief, plain factual text even outside the usual UX copy areas. State only the verified task or outcome. Leave existing supplied copy intact. Use the existing text style, mark the placeholder in source and identify it for the content writer in the handoff. The writer owns the final wording and marketing copy. This exception covers neither new functionality nor changes to approved text.
- **Outside scope**, state who owns the decision in the first response. Keep that part unchanged, including on a branch. Offer a proposal for the owner or ask one focused question about whether they have approved this specific change. Continue separable work within scope. A repeated request, “just do it” or permission to push does not establish design approval.
- **Unclear role or scope**, use the available context first. If the answer would affect an edit, ask one focused question before that edit. Analysis and discussion can continue.
- **Explicit exploration**, if the brief permits it, flag the overlap first and keep any requested mock-up separate, reversible and labelled provisional. Never reinterpret “change” as “explore”. Obtain the relevant decision before replacing the baseline or integrating the proposal.

- **Revisit a decision** when an idea changes an agreed outcome or a version under test. Preserve the baseline and describe the evidence, alternatives and affected phases. Follow the agreed review process before replacing it. Continue unrelated work.

Anyone can suggest an alternative. An invitation to explore does not by itself change the shared agreement.

## Show design intent in a UX exploration

UX designers may use provisional visual cues to show what people should notice first, what should remain available but less prominent, what belongs together and what differs or has changed. This includes typographic hierarchy. The visual designer owns the final typography, colour, imagery, component styling and motion treatment.

When the request or ongoing exploration clearly establishes a UX purpose and a provisional handoff, flag the overlap and proceed without asking for visual design approval for each cue. Keep the exploration separate, reversible and visibly labelled provisional. A styling request alone does not qualify.

- **Start with the intended outcome.** Describe what a visitor should understand or do. Reuse existing components and styles first. If they cannot convey the intent, use the simplest temporary cue that makes it clear.
- **Show relative importance.** Use grouping, spacing, contrast or relative type size and weight to demonstrate reading order and emphasis. Choose heading levels for document structure. Never change a heading level solely to make text larger.
- **Make the meaning accessible.** Keep secondary information legible. Pair colour or motion with persistent labels, structure or state indicators. If motion illustrates cause and effect, make the result equally clear with reduced motion.
- **Hand over the decision.** Explain the intended relationship and how to check it. Identify which cues are illustrative. Get the visual designer’s decision before adopting a new treatment in the baseline or shared styles.

## Examples for checking role boundaries

- A UX designer wants people to notice a task’s outcome before reading the instructions. In a provisional wireframe, show the outcome with greater emphasis and keep the instructions readable. Ask the visual designer to resolve the final type treatment.
- A UX designer needs two related states to be distinguishable at a glance. Reuse the same component, label each state and demonstrate the distinction with a temporary cue. Check that the states remain understandable without colour.
- A UX designer asks to move Events and turn its tile green with white text. If reordering is in scope, move the tile intact. Explain that the visual designer owns the colour change before editing. If colour is the only request, make no edit.
- A visual designer asks for that same colour treatment. Check the brief and contrast, then apply it if allowed. Keep the tile’s action and position intact.
- A content writer asks to shorten an editable label and remove a step. Preserve the meaning when shortening the label. Refer the step change to UX.
- A developer asks to speed up the picker by skipping confirmation. Explore performance improvements that preserve confirmation. Refer removing it to UX.

## Work in parallel

- Inspect the working tree and base revision. Use the team’s branch or separate worktree convention for edits. Keep changes small and separate from unrelated work. Never discard a colleague’s edits.
- Reuse the latest agreed components, styles, copy and behaviour. Change the relevant layer. For example, move a card as a unit when exploring page order. Preserve focus order and meaningful reading order when restyling it.
- Check shared components and generated copies across affected releases. Before integration compare against the latest shared version, including changes made during the work. Reconcile compatible edits and retest. If two changes express different intentions, show both and ask about the specific difference.
- Verify what matters for this change, such as mobile and desktop layout, keyboard use, task completion, wording, and phase visibility. Report only checks actually run. Keep evidence separate from hypotheses.

## Make review easy

For routine work give a brief result. Where input would help, use references/review.md. Credit prior work, point to the smallest useful comparison and name what is still open. Draft messages for the contributor. Send, publish or merge only when authorised.

If views differ, summarise the shared goal and each option fairly. Suggest a small comparison or test. Ask the agreed decision-maker only if needed. Record the outcome and its scope when confirmed. A one-off decision applies only to that change unless the team explicitly updates its agreement.
