<p align="center">
  <img src="public/icons/icon.png" width="128" height="128" alt="Smart Wrong Notebook app icon">
</p>

# Smart Wrong Notebook (智能错题本)

[简体中文](README.md) | **English**

## Customized Version

This repository is a family learning fork of [margrop/wrong-notebook](https://github.com/margrop/wrong-notebook). Releases and issues belong to [yydsmf/wrong-notebook](https://github.com/yydsmf/wrong-notebook). The upstream badges, demo links and feature descriptions below are retained as project background.

- Administrators maintain the question bank and exams. Students share the administrators' complete bank and exams while keeping separate answers and review progress.
- Failed student grading caused by connection errors, timeouts or temporary service failures is retried after 10 minutes, then after another 30 minutes if needed, for at most two automatic retries. The schedule survives restarts. Manual retries process unfinished answers in the original submission, preserving successful results and student answers. Unfinished grading remains accessible alongside new review questions, with graded and ungraded counts and the next retry time.
- The student interface focuses on reviews and exams, with multiple choice, true/false and handwritten answer uploads. Each question can be submitted once per calendar day. Four consecutive correct graded answers remove it from the review plan; a wrong answer resets the streak. Questions submitted today are not assigned again, whether correct, wrong, awaiting grading or failed, and only the current grading result is shown. Pending or failed grading does not count and the question can be reviewed again the next day; failed grading can be retried on the original submission. When no questions are due, the latest review result is shown. Exams can restore the latest submission. History remains available to administrators. Each result retains the student's text and handwriting; grading notes, reference answers and explanations support Markdown and formulas.
- Administrators can open Student submissions on a user's detail page to inspect review and exam history, grading status, correct counts and accuracy. Paginated details include question snapshots, figures, student answers, handwriting, reference answers and AI feedback, without resubmitting answers or making new AI calls.
- Photo import supports manual rotation before cropping and faithful transcription of wording, units and formulas. SVG figure generation is disabled during photo import; figures can be cropped from originals and uploaded repeatedly after import.
- Multi-image recognition, reanswering and saving send the image list once without duplicating the first image. The proxy body limit accommodates complete requests instead of truncating them at the default 10 MiB. Image transfer limits remain 20 images, 20 MiB each and 50 MiB combined, without additional compression.
- Background AI requests receive streamed responses with stage progress and task retries. Retrying image recognition preserves complete source-image addresses and image order for both automatic import and manual review. Question rendering improves support for underlines and fraction blanks.
- Legacy installations using the default password can read setup status and complete the password change. Other restricted APIs return JSON errors; background tasks stay hidden during setup and until the password is changed.

The first preview preserves the complete upstream commit history and publishes a snapshot of the current customized application. Later upstream refactors require separate integration and verification. See the [release guide](doc/release-guide.md) for date tags and validation. npm publishing and signed Android releases remain disabled until the fork's own publishing permissions and signing configuration are ready.

[![GitHub downloads](https://img.shields.io/github/downloads/margrop/wrong-notebook/total?label=downloads&logo=github)](https://github.com/margrop/wrong-notebook/releases) [![npm downloads](https://img.shields.io/npm/d18m/wrong-notebook?label=npm%20downloads&logo=npm)](https://www.npmjs.com/package/wrong-notebook) [![GitHub stars](https://img.shields.io/github/stars/margrop/wrong-notebook?logo=github)](https://github.com/margrop/wrong-notebook/stargazers) [![GitHub forks](https://img.shields.io/github/forks/margrop/wrong-notebook?logo=github)](https://github.com/margrop/wrong-notebook/forks)

[![Desktop](https://img.shields.io/badge/Desktop-Windows%20%7C%20macOS%20%7C%20Linux-informational)](https://github.com/margrop/wrong-notebook/releases) [![Android](https://img.shields.io/badge/Android-34A853?logo=android&logoColor=white)](https://github.com/margrop/wrong-notebook/releases) [![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)](https://github.com/margrop/wrong-notebook/pkgs/container/wrong-notebook) [![npm](https://img.shields.io/badge/npm-CB3837?logo=npm&logoColor=white)](https://www.npmjs.com/package/wrong-notebook) [![fnOS](https://img.shields.io/badge/fnOS-fpk-0A84FF)](https://github.com/margrop/wrong-notebook/releases) [![Web](https://img.shields.io/badge/Web-PC%20%7C%20Mobile-orange)](https://wrong-notebook-demo.margrop.net)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE) [![Release](https://img.shields.io/github/v/release/margrop/wrong-notebook?include_prereleases)](https://github.com/margrop/wrong-notebook/releases) [![CI](https://github.com/margrop/wrong-notebook/actions/workflows/ci.yml/badge.svg)](https://github.com/margrop/wrong-notebook/actions/workflows/ci.yml) [![CodeQL](https://github.com/margrop/wrong-notebook/actions/workflows/codeql.yml/badge.svg)](https://github.com/margrop/wrong-notebook/actions/workflows/codeql.yml) [![npm](https://img.shields.io/npm/v/wrong-notebook)](https://www.npmjs.com/package/wrong-notebook)

An AI-powered notebook for the questions you got wrong. Snap a photo or type a question, and AI recognizes it, solves it, tags it with knowledge points and rates its difficulty. Manage your notebooks, practice with similar questions, build printable exams and track how well you have mastered each question.

**⬇️ [Download](https://wrong-notebook.margrop.net/en/download/)** · **🚀 [Live demo](https://wrong-notebook-demo.margrop.net)** (account `demo@localhost`, password `demo123456`) · **🌐 [Project website](https://wrong-notebook.margrop.net/en/)** · **📖 [Docs (Wiki)](https://github.com/margrop/wrong-notebook/wiki/Home-en)**

> The demo uses a shared account and its data is visible to every visitor. Do not enter personal information. Articles: [Stop Copying Mistakes. Start Learning from Them](https://blog.margrop.net/en/post/wrong-notebook-ai-family-learning/) · [Free MiniMax Accounts, fnOS, and Daily Review](https://blog.margrop.net/en/post/wrong-notebook-minimax-free-ai-review/)

## 🌟 Highlights

- **🤖 AI recognition and explanations**: snap a photo, take a screenshot or type the question; AI recognizes it, writes the answer and analysis, explains the mistake, tags knowledge points and rates difficulty from 1 to 5 stars.
- **🔊 SVG animated explanations that talk**: AI turns the solution into a step-by-step animation with voice narration, and the animation waits for each step to be read before moving on. Two kinds of voice are available:

  | Voice | Sound | Cost |
  | :--- | :--- | :--- |
  | Browser voice (Web Speech) | Read by the device's built-in voice; sounds stiff, and the voice varies by device | Free |
  | Cloud TTS (MiniMax, Qwen, Zhipu GLM-TTS, StepFun, Volcengine Doubao Speech, Volcengine Agent Plan, OpenAI) | Natural, just like a real person explaining the problem, and the same on every device | Paid; **a Token Plan or similar subscription is recommended** over pay-as-you-go. Volcengine offers a [free trial quota](https://docs.volcengine.com/docs/ark/free-inference-quota?lang=zh) you can turn on by following its docs |

- **🆓 Works with free accounts**: choose the "MiniMax Code OAuth" channel and sign in with a MiniMax Code account in the browser, with no API key to buy; the app checks in every day to collect credits (see [MiniMax Code OAuth](#minimax-code-oauth)). New Volcengine users also get a [free inference quota](#volcengine-free-trial).
- **📚 A complete review loop**: auto-graded similar questions, AI mastery estimates, daily review at Ebbinghaus intervals, and printable exams built from your mistakes with per-question results.
- **📦 Install anywhere**: Docker image (amd64 / arm64), npm, Windows, macOS, Linux, fnOS, Android phones and tablets (standalone or client), or add it to your home screen as a PWA.

> This repository is a fork of [wttwins/wrong-notebook](https://github.com/wttwins/wrong-notebook); most of the features above and below were added here. The built-in knowledge-point library follows the Chinese K-12 curriculum (primary, junior high and senior high school). The interface is available in Simplified Chinese and English.

## ⭐ Star History

<a href="https://www.star-history.com/#margrop/wrong-notebook&amp;Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=margrop/wrong-notebook&amp;type=Date&amp;theme=dark">
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=margrop/wrong-notebook&amp;type=Date">
    <img src="https://api.star-history.com/svg?repos=margrop/wrong-notebook&amp;type=Date" alt="GitHub star history chart for margrop/wrong-notebook">
  </picture>
</a>

## 🖼️ Screenshots

The screenshots below were captured from the running app on 2026-10-22 using English demo questions, answers, explanations, knowledge points and exams. The Student account and practice records are sample data. Click an image to view it full size.

**Notebook**: see each question's summary, difficulty stars and knowledge points on one page. Filter by grade, term, mastery and A/B paper, open a question by its ID, compare similarity or print in bulk. The list loads card data only. Original images, answers and explanations load in question details or print preview, reducing data transfer when paging.

![English math questions with difficulty stars, English knowledge-point tags and filters](doc/screenshots/en/notebook.png)

<details>
<summary><strong>Input and preferences: photo upload, text input, review before import and configurable duplicate detection</strong></summary>

The home page offers photo upload, manual input and direct entry, with drag-and-drop and clipboard paste.

When saving direct entries or reviewed questions fails, the page keeps the specific reason and suggested next steps, distinguishing AI grade recognition, field-length or paper-group validation, sign-in status, database migrations and write permissions, and network or proxy errors. If AI grade recognition fails, enter a grade manually or switch to a fixed grade before saving again. After a timeout or disconnection, check whether the question was saved before retrying to avoid duplicate submissions.

![Photo upload, manual input, direct entry, clipboard paste and screenshot on the home page](doc/screenshots/en/upload.png)

General settings control review before import, the per-user grade rule (fixed grade or AI recognition), SVG animated explanations, GeoGebra demos, the similarity threshold for duplicate detection and the mastered threshold. Paper groups (A/B/Other) can be customized in settings: rename default groups, add custom groups (e.g. Unit Test, Midterm, Final), deactivate or delete custom groups.

![Review before import, animated explanations, GeoGebra and duplicate threshold in General settings](doc/screenshots/en/preferences.png)

</details>

<details>
<summary><strong>Question details: formulas, difficulty stars, knowledge points and paper info</strong></summary>

Each question shows its text, knowledge points, grade, term and paper level. Click **Edit grade/semester** to change the grade or term; the review page also provides a selector. You can check the original photo and start practicing similar questions from here.

![An English linear-equation question with formulas, difficulty stars, knowledge points, grade and term](doc/screenshots/en/question-detail.png)

</details>

<details>
<summary><strong>SVG animated explanations: step-by-step animations of the solution, with voice narration</strong></summary>

An English animated explanation of a hexagon coloring problem, showing region relationships and the recursive counting. The player supports pause, seeking, replay and full screen. Click the speaker for voice narration: the browser voice is free but stiff, while cloud TTS sounds natural, just like a real person (paid; a Token Plan or similar subscription is recommended).

![English SVG explanation of a hexagon coloring problem with an English counting table and player controls](doc/screenshots/en/svg-animation.png)

</details>

<details>
<summary><strong>Review feedback: similar questions, answer history and AI mastery estimate</strong></summary>

Results from practice questions and exams are collected under the original question; expand a record to see the variant question and its answer. AI estimates your mastery from the actual answer history to help plan the next review.

![An English exam variant, sample wrong-then-right answer history and a mastery estimate](doc/screenshots/en/mastery-history.png)

</details>

<details>
<summary><strong>Exams and printing: generate exams from your mistakes and record results per question</strong></summary>

Generated exams keep each source question's ID and show every attempt, so you can trace the effect back to the original question.

![An English demo exam with source IDs and sample results from multiple attempts](doc/screenshots/en/exam.png)

The print preview can include an answer page and sets the answer space below each question: automatic by question type (less for fill-in, choice and true/false questions, more for worked problems with extra room per sub-question), a fixed none, small, medium or large, or manual per-question adjustment (saved automatically and reused next time); download it as HTML, print it, or save it as PDF from the browser.

![An English exam print preview with source IDs, answer page toggle and export options](doc/screenshots/en/exam-print.png)

</details>

<details>
<summary><strong>Knowledge library: browse by subject, grade and chapter</strong></summary>

The tag library organizes knowledge points by curriculum level. Knowledge points now live under the **Stats** section: the "Knowledge Points" tab browses the standard library and manages custom tags, and the "Knowledge Point Stats" tab shows usage frequency. This demo uses English sample tags for algebra and geometry.

![English grade 4 tags expanded to show linear equations, adding fractions, angles, and area and perimeter](doc/screenshots/en/knowledge-tags.png)

</details>

<details>
<summary><strong>Statistics: mistake distribution, mastery rate, practice accuracy and trends</strong></summary>

Mistake statistics show total mistakes, mastered count, mastery rate, subject distribution and monthly trend.

![Mistake count, mastery rate, subject distribution and monthly trend charts](doc/screenshots/en/error-stats.png)

Practice statistics show total practice, accuracy and active months, with distribution and trends by subject and difficulty.

![Practice count, accuracy, active months and practice trend charts](doc/screenshots/en/practice-stats.png)

</details>

## ✨ Features

### Input and recognition

- **📷 Many ways to add questions**: upload images, paste from the clipboard (Ctrl/⌘+V), take a screenshot, or type the question (Markdown and LaTeX supported). Crop images with mouse-wheel, pinch or button zoom. Multiple images belong to one question by default: rotate and crop each in order, then recognize them together in one request and keep every source image, including passages and questions on separate pages. Only explicitly selecting multi-question mode imports each region as a separate question.
- **🤖 AI recognition and solving**: AI extracts the question text, answer, analysis, the student's wrong answer and the cause of the mistake, identifies the subject and picks tags from the knowledge library. Turn on "Review before importing" in **Settings → General** to check and edit results before saving.
- **🎓 Grade rule for new questions**: choose a fixed grade or AI recognition per account under **Settings → General**. Fixed mode uses the selected grade and semester, falling back to the account's current grade if unset. AI infers the grade from the question and leaves it unset when uncertain. Applies to images, text, batch selection and Openclaw; manual choices take priority. Direct entry without a grade uses one short AI request, counted toward your daily limit; duplicates do not trigger it. Existing questions and restored grades are preserved.
- **🔁 Duplicate detection**: on import, question text is compared by similarity. Above the threshold (90% by default, adjustable in settings) the question is not imported again; a new wrong attempt is recorded on the original instead.
- **🆔 Question ID**: every question has a 6-digit ID you can copy or type into the notebook to open it directly. Printed questions and exams show the source ID so you can find the original when entering results.

### Question content

- **Question angle labels**: basic geometry compares explicit values such as `angle AOB measures 60 degrees` and the corresponding Chinese notation against labels on the same visible vertex and two rays. Reversing the endpoints names the same angle; changing the vertex cannot borrow its label. Repeated labels must agree, and a right-angle square represents 90 degrees. Integers, decimals and fractions are compared exactly without rewriting labels. Unknowns, angle identifiers, approximate values, compound expressions, questions, assumptions, proofs and candidate statements are not evaluated. Illustrative coordinates do not supply ordinary angle values or answers. Clearly scoped panels are checked independently, with whole-figure or whole-group fallback to the complete legacy SVG, original image or manual figure; legacy SVG is not guaranteed mathematically correct.
- **Question coordinates**: coordinate templates compare visible matching point names, x/y order, signs and complete finite decimals against explicit statements such as “Point A has coordinates (1,2)” and common Chinese forms, without floating-point tolerance. An unmatched name in a single figure is not guessed; clearly scoped panels are checked independently, and missing names or conflicts trigger whole-group fallback. Transformations, other coordinate systems, relative coordinates, vectors, polar coordinates, questions, assumptions, proofs and candidate statements remain conservative skips. Unknown expressions are not partially parsed or evaluated. Points are not moved, values are not supplied, and basic geometry's relative layout is not treated as mathematical coordinates. Legacy figures, original images and manual figures remain available, with no additional model requests.
- **Named main-figure statements**: statements such as “Triangle ABC is an isosceles triangle” and “ABCD is a square,” including common Chinese forms, also check triangles and quadrilaterals. Basic polygons are matched by case-sensitive visible point labels and boundary order; hidden IDs and interior points cannot substitute for a named vertex. Cyclic or reversed boundary order is accepted, while crossed order or an explicitly missing label triggers whole-figure fallback. The current parser handles three or four single-letter Latin point names only; area, solid and coordinate templates cannot express vertex names and do not stand in for named polygons. Candidate statements in choice or judgment questions, composite diagrams and uncertain contexts remain conservative. Original images and legacy figures remain available.
- **Number-line point labels**: labels are placed together to avoid the axis, ticks, all point markers and other text, with checks that each label remains nearer its own point than a neighbor. Unnamed points participate too. Explicit letter names must be unique within a number line; different names at the same value are retained. The canvas trims outer whitespace without moving points, removing ticks or changing values. Unreliable layouts trigger whole-figure or whole-group fallback. Regeneration applies the new layout to saved figures.
- **Structured figure font sizes**: new templates keep text at 12px or above, including dense table cells. Dense number lines first try smaller labels down to that minimum; number-line and coordinate axes preserve decimal tick values and reachable endpoints without rounding. Titles or labels that cannot fit trigger a whole-figure fallback. This minimum is measured in template coordinates; the displayed size still depends on scaling. Original images, manual figures and legacy SVG keep their existing behavior.
- **Cube nets**: six equal squares are checked locally for a foldable cube topology before the fixed template renders them. Disconnected, duplicated, non-foldable or uncertain layouts fall back instead of treating cuboid or composite-solid nets as cube nets.
- **Stacked solids**: the structured `stacked_solid` template renders only two regular cuboids centered one above the other, with the top cuboid no wider or deeper than the base. It uses a fixed axonometric projection, hidden edges and separate dimension labels for both parts. Suspended, offset, hollow, side-by-side, multi-object or net diagrams remain on the original image, manual figure or complete legacy SVG fallback.
- **Net question checks**: an explicit cuboid-net statement rejects the cube-net template; candidate wording such as “which nets can form a cube” remains conservative and is not treated as a known fact.
- **Integer digit-count checks**: when a question explicitly states an integer digit count, known values are checked by their absolute integer value, excluding signs and leading zeros; `34.0` is checked as 34. Neither `3.4` nor a value with a tiny nonzero fractional part counts as a two-digit integer. Comparison does not use floating-point rounding, rewrite figure text, or solve unknown blanks or complex expressions.
- **Explicit measurement checks**: new structured figures check equal square sides, cube edges, opposite horizontal sides of rectangles and parallelograms, radii and diameters of one circle, and explicit degree labels on right-angle marks. A chord cannot exceed a known diameter or twice a known radius; chord and diameter labels for the same endpoint pair must agree. Limited numeric and fraction formats and common metric units are compared exactly without rewriting labels. Unitless values are compared only with other unitless values. Relative drawing dimensions and chord angles do not determine physical lengths; unknown expressions are not solved and missing units are not inferred. Contradictions trigger whole-figure or whole-group fallback; legacy SVG is still checked only for safety. Regenerating a question figure without usable output reports failure and keeps the existing figure, with retry available in background tasks.
- **Circle point checks**: small radial errors are aligned to the circumference while preserving direction, using the same projection for validation and drawing. Distinct point IDs that coincide after alignment or form a zero-length chord cause whole-figure fallback; diameters are checked using the aligned endpoints too. Point names are not merged, segments are not deleted, and existing error tolerances are not widened.
- **Question-to-arithmetic cross-checks**: one complete integer or finite-decimal expression, or an explicit digit-count condition such as “a two-digit number times 25”, checks both operands, signs, operator and stated digit counts. Common LaTeX operators and English operation words are supported. Valid, fully separated leading date, time and question-range headers are excluded from expression extraction; common parameter-free style and spacing commands do not cancel checks. Date-like text in the body or formulas is still handled conservatively. Decimal comparison is exact and leaves saved text unchanged. Story numbers, fraction slashes, compound expressions, chained operations and multiple candidates are not reduced to numeric fragments. Conflicts try the complete legacy SVG; without usable output no new figure is returned, preserving the original-image and manual-figure workflows. This does not provide general formula evaluation or decimal-point alignment.
- **Math-label wrapping**: SVG text is not passed through KaTeX. Paired delimiters and a finite set of common raw LaTeX commands with complete arguments, including `\frac {1} {2}`, `\sqrt [3] {27}`, `\mathbb {R}`, `\operatorname {lcm}`, `\substack {a=1\\b=2}`, `\overset {?} {=}` and paired `\left ... \right`, stay indivisible. Incomplete arguments are not guessed; the figure falls back when the expression cannot be represented or fit. Legacy SVG, the original image and manual figures remain available.
- **Question-to-main-figure checks**: direct statements such as “The figure is a square” or “下图是一个正方形” check area figures, solids and an unambiguous single basic polygon against the stated shape and necessary dimensions. Equal-sided rectangles and equal-edged cuboids remain valid. Basic polygons support rotation, reversed order, collinear intermediate points and internal construction lines, checking explicit labels on complete equal sides. Partial sides and diagonals are not whole-side measurements; drawing proportions do not determine physical lengths, and original points are not moved. Trapezoids require exactly one parallel pair. Subsequent calculation questions retain the shape constraint. Shape questions, truth judgments, proof tasks, assumptions, quotations, partial diagrams, multiple shapes, circles, separate exterior elements and figure groups do not establish one main polygon. Clear conflicts trigger whole-figure fallback. These are limited rules; check against the original image.
- **Missing point names in question relations**: when a question explicitly references `AB`, `∠ABC`, `AB∥CD`, `AB⊥CD`, or a chord, diameter or radius in a circle, and some normalized names are present in the structured figure while others are missing, the program no longer silently drops the relation and falls back for the whole figure. If all names are absent or the notation cannot be uniquely split, it stays conservative to avoid treating variables or ordinary text as geometry. Common wording such as “connect point A and point B” is supported; validation never invents points, moves points or adds segments.
- **Option-scoped group checks**: when a figure group question explicitly separates panels with wording such as “Figure A: …; Figure B: …”, “Option A: …; Option B: …” or “(A) …; (B) …”, point, segment, angle, circle and main-shape conditions are checked only against the matching panel. A missing or conflicting condition falls back for the whole group. Comparisons such as “compare A and B” or unscoped “which option is correct?” remain conservative and do not apply one statement to every panel; conflicting candidate statements in multiple-choice and true/false questions are not treated as facts about the figure.
- **Closed-segment main figures**: when `basic_geometry` has no `polygons`, the program uses a shape for question consistency only when all solid segments form exactly one simple closed cycle. Open chains, multiple cycles and extra solid segments remain conservative skips; dashed internal construction lines may remain. Segments are never added, removed or moved to pass validation.
- **Visible point names**: in basic, number-line, coordinate and circle figures, a Latin letter with optional numeric or subscript suffix and prime marks must name only one point, including the circle center. Duplicates after full-width ASCII and surrounding whitespace normalization trigger whole-figure fallback. Case, numeric versus subscript suffixes and different prime forms remain unchanged; unnamed points, descriptions, hidden IDs and other notation are not inferred as duplicates. Names may repeat in separate panels; validation never renames, merges or moves points.
- **Question point relations**: when the wording explicitly says “connect AB”, “segment AB”, “∠ABC”, “AB∥CD” or “AB⊥CD”, the program checks the matching points, segments, angle rays and directions in the same subfigure. Polygon boundaries count as sides and reversed endpoint order is allowed; diagonals, neighboring points, other angles and other subfigures cannot stand in for the requested relation. Ambiguous variable or length notation is skipped conservatively, with the original image, legacy figure or manual figure preserved.
- **Circle point relations**: for `circle_geometry`, explicit `radius OA`, `chord AB`, `diameter AB`, `connect AB`, `central angle AOB`, `inscribed angle ACB`, `arc AB`, `major arc AB`, `minor arc AB`, `semicircle AC`, `sector AOB` and the corresponding Chinese or English wording are checked against the center, circumference points, `radii`, `chords`, `diameters`, `arcs` and `sectors`. A diameter may satisfy a chord reference, but an ordinary chord cannot satisfy a diameter reference; a radius and both sides of a central angle must connect the center to circumference points, while a matching sector may express the central angle and an inscribed angle requires two actual chords. Two-point arcs use `arcType`; the middle point in a three-point arc name must lie inside the selected arc and its side may be selected by `through` or `arcType`, without requiring the JSON to repeat the question label. A semicircle requires diameter endpoints plus a third point. Postfix wording such as “AB is a chord” and “AB is a diameter” is supported. Ambiguous wording remains conservative and does not invent segments from coordinates or text.
- **Arc and sector circle scope**: arcs, major/minor arcs, semicircles and sectors in dedicated circle diagrams also check the center specified by `in circle O` or the corresponding Chinese wording. Scope continues across commas, changes at a new explicit circle reference and ends at a sentence, semicolon or line break. The two or three points in an arc name must be distinct circumference points; the center cannot serve as its third point. Following English length or area descriptions are kept separate from point names, while digits, subscripts and primes are preserved. Direction checks use only the structure's own `arcType` and `through`; omitting both uses the actual minor arc rather than borrowing a third point from the question to change sides. A missing or mismatched specified center, or a clear point conflict, causes the whole figure to fall back. Ambiguous longer names are treated conservatively without truncating them into another arc. Basic geometry still does not infer arc directions or sector regions.
- **Circle relations in composite geometry**: `basic_geometry` checks explicitly named radii, chords, diameters, central angles and inscribed angles. Circumference points must lie on the corresponding circle, named segments must actually be drawn (polygon edges count), and diameters must pass through their center. Wording such as `圆O中`, `在圆O内`, or `in circle O` scopes validation to that circle. An inner/outer circle reference must match one existing `circles.label` in full; names are never inferred from radius size, and duplicate names cause fallback. A full circle name takes priority over a center-point match. Scope continues across comma-separated relations, changes at a new explicit circle reference, and ends at a sentence, semicolon or line break. Merely mentioning several circles does not establish ownership. Concentric circles named only by their shared center remain candidates according to their radii. Arc directions and sector regions require `circle_geometry` or fallback to the legacy figure or source image; lines are never inferred from point positions.
- **Triangle subtypes**: explicit main-figure declarations of isosceles, equilateral, right and isosceles right triangles check both area templates and a single basic triangle. Complete equal-side labels must agree. Three explicit complete side lengths with matching unit categories are checked exactly against the Pythagorean relation for right triangles. Unknown values, missing units, partial sides, internal heights and vertex descriptions do not supply side lengths or calculated answers. Area triangles accept `apexRatio` from -1 to 2, with 0 and 1 allowing either base endpoint to be the right-angle vertex; the height is a complete side only at an endpoint. Coordinates allow limited error while labels use exact comparison; source-image recognition still needs checking.
- **Exterior heights in area figures**: triangle heights may meet extensions to either side of the base; parallelograms and trapezoids also support exterior heights. Templates draw the height, dashed base extension and right-angle marker without including the extension in the labeled base length. The complete diagram fits proportionally, preserving unknown labels. Automatic quadrilateral heights use an outer upper vertex; named feet or specified height vertices require basic geometry. Complex or unreadable figures retain whole-figure fallback. Saved figures adopt the new template only when regenerated.
- **Triangle side feasibility**: when the question explicitly declares a triangle as the main figure, three known complete side lengths in a single basic triangle must satisfy the strict triangle inequality; equality also triggers fallback. Metric units use exact conversion, while unitless values are compared only with unitless values. Unknown sides, missing units, partial segments and internal heights do not supply values, and drawing proportions do not determine physical lengths. Questions, judgment tasks, assumptions and candidate statements do not impose this condition. Conflicts preserve the complete legacy SVG, original image or manual figure without rewriting the question or filling answers.
- **Rhombus checks**: explicit Chinese or English main-rhombus statements check four equal sides, two parallel opposite pairs and named boundary order. Squares also qualify; right angles are not required. Complete side labels are compared exactly, excluding partial segments, diagonals and internal heights. Simple base-height figures reuse area templates, keeping slanted sides separate from perpendicular heights and relative drawing dimensions separate from physical lengths. Questions, assumptions, proofs and candidate statements remain conservative. Explicit conflicts cause whole-figure or whole-group fallback without moving points, rewriting questions or filling answers.
- **Chart ranges and labels**: bar charts keep a zero baseline, and value labels avoid bars, category text, titles, units and axes together; line charts respect explicit `minValue` / `maxValue` and the actual data instead of expanding small decimal data to `1` or turning an all-negative range positive. Line-chart value labels also avoid segments and points. If labels cannot be preserved and placed readably, the complete legacy figure, original image, or manual figure is used.
- **Answer blanks in vertical arithmetic**: structured arithmetic preserves boxes, question marks, underscores, unknown digits and expressions; existing integer recomputation no longer fills these blanks. Multiplication rows keep their digit shifts even when the top operand is unknown. Duplicate positions or shifts beyond a known integer multiplier cause a whole-figure fallback. Check question data against the source; legacy SVG fallback is sanitized for safety but not mathematical correctness.
- **Arithmetic layout**: newly generated arithmetic sizes its canvas around complete values, row labels and notes, reducing outer whitespace in the initial phone view. Integers and simple unknown digits use fixed column anchors so boxes and digits share the same place spacing. Unambiguous decimal addition and subtraction without partial products align decimal points. Decimal multiplication aligns the last digit, placing decimal points between columns and retaining trailing zeros and unknown boxes without recalculating decimal values or filling answers. Partial-product shifts cannot exceed the digit count of a multiplier with explicit numeric or unknown-digit positions, excluding signs and the decimal point. Division uses a dedicated long-division bracket with the quotient above, divisor on the left, aligned subtraction rows and an optional remainder. Notes appear below the complete calculation, in at most three lines with fonts of at least 12px. Content beyond the layout capacity causes a whole-figure fallback. Long arithmetic may still require scrolling. Decimal division, complex expressions and unclear column relationships stay as complete text rows; general formula typesetting is not provided.
- **Mathematical figure labels**: local templates preserve powers, subscripts and fraction characters. Shared wrapping keeps common numbers, radicals, spaced expressions and value-unit pairs together, including `12.5 cm`, `3 / 25`, `x² + y²` and `120 千米/小时`. Ordinary Chinese and English descriptions can still wrap. Width estimates use Unicode grapheme clusters, so combining accents, variation selectors and joiners are not counted twice. Paired `$…$`, `$$…$$`, `\(…\)`, `\[…\]` formulas and contiguous raw commands such as `\frac{…}{…}` are kept as indivisible tokens. SVG text does not run through KaTeX; content that cannot be represented or fit triggers a whole-figure fallback. These rules neither calculate nor rewrite formulas and do not replace general mathematical typesetting.
- **Geometry labels**: point names, segment lengths, angles, sectors, arc labels and circle names in basic geometry, circle diagrams and coordinate planes are placed together to avoid question segments, circles, angle marks, point markers and other text. Length labels stay beside the middle portion of their segment. Angle labels stay inside their angle and outside its marker; sector labels remain inside their sector, and arc labels outside their corresponding arc. Circle names stay inside their own circle and avoid other circle interiors that could make their association ambiguous. Titles, ticks and fixed descriptions retain their anchors and are checked for collisions. Geometry and question data are preserved; if no reliable position is available, the existing figure fallback is used. Complex relationships and recognition results still need checking.
- **Geometry on phones**: newly generated structured geometry, circle, coordinate, area and cuboid figures trim unused canvas space using complete shape and text bounds, with room for strokes and unchanged geometry proportions. This improves default label size on narrow screens. Area and solid dimensions use shared collision checks and stay associated with their edges. Their titles wrap to at most three lines based on the figure width and sit apart from shapes and dimension labels, reducing excess width and top padding. The entire figure falls back if a label would be smaller than 12px in the template or cannot fit reliably. Long circle and coordinate titles also use at most three lines and a minimum template font size of 12px. A separate title band preserves the diagram's internal coordinates, ticks and labels; indivisible tokens that cannot fit cause the whole figure to fall back. Existing figures keep their saved dimensions until regenerated; dense figures still support the enlarged viewer and zoom. The viewer and cropper anchor zoom to positions within the image, accounting for centering, padding and existing scrolling. Buttons use the visible image center; scroll boundaries limit how far the anchor can be preserved. Display and print scale the image once, with wide-image limits on the container to avoid shrinking narrow figures twice.
- **Small-circle labels**: basic-geometry circle names stay inside their owning circle and may reduce their font size down to 12px when necessary. If the complete label still cannot fit, the whole figure falls back instead of clipping or silently dropping the label. The owning center marker may be covered by its circle name; other points and shapes remain layout obstacles.
- **Default figure reading**: after loading, SVGs with reliably measurable explicit font sizes retain a reading size of at least 12px at 100%. Wide and tall figures scroll within their own region instead of shrinking labels to fit a phone. Saved scale settings still apply to the page. The enlarged viewer defaults to an independent reading size, with a Fit whole figure / Reading size switch, scrolling, keyboard navigation and further zoom. Each mode uses its own initial size as 100%; switching modes resets zoom, and closing the viewer keeps the saved scale. Manual images and legacy SVGs that cannot be measured reliably keep their existing display and enlarged viewer. Printing restores page fitting and includes the complete figure rather than the clipped scroll viewport.
- **Mixed-fraction diagrams**: fraction bars and circles retain the whole-number part, showing equally sized complete units and the remaining fraction, together with the total. A shaded diagram requires explicit non-negative integer numerator and denominator values, with partition and filled counts matching them; unknowns, expressions, decimals and negative values cannot be shaded from guessed metadata. The diagram supports whole numbers from 0 to 5; larger or unclear whole-number parts trigger a full fallback instead of silently disappearing. Ordinary stacked fraction text keeps its existing whole-number support without this diagram count limit.
- **Question-to-fraction cross-checks**: when a question uniquely states “the fraction is 3/4” or “the numerator is 3 and the denominator is 4,” including the corresponding Chinese wording, structured numerator and denominator text are compared item by item. Candidate comparisons, questions, assumptions, quotations, multiple fractions and complex expressions remain conservative skips. Explicit conflicts trigger whole-figure or whole-group fallback without rewriting or evaluating the fraction; original images, legacy SVG and manual figures remain available.
- **Multiple figure panels**: structured groups support 2–6 independent panels for one question, preserving option order and labels with a common pixel scale. When question text is segmented by labels, Latin labels shaped like point names (such as `A`, `A1`, `A₁` or `A′`) require punctuation, parentheses or an explicit figure/option prefix to avoid ambiguity. Group titles wrap to at most three lines, with extra line height included in the layout. Numeric values and adjacent units stay intact; the whole group falls back if they cannot fit. Size comparisons require basic or circle geometry described in common coordinates; other templates fit their own canvases and cannot establish relative physical sizes. If a panel is invalid, text is too dense or the complete group cannot fit, the whole group falls back instead of displaying incomplete options. Check the model's labels, panel count and relative sizes against the original.
- **∑ LaTeX formulas**: formulas in questions, answers and analyses are rendered with KaTeX, supporting `$…$`, `$$…$$`, `\(…\)` and `\[…\]`; switch between source and preview while editing. When a formula has syntax errors, a **Fix LaTeX** button appears and AI fixes only the formula syntax.
- **📝 Regenerate the solution**: **Regenerate full solution** on the details page asks AI to rewrite the answer and analysis (with confirmation before overwriting); knowledge points and the cause of the mistake stay unchanged.
- **🖼️ Question figures**: photo recognition keeps the originals and a figure description; after import, figures can be manually cropped and uploaded repeatedly. AI figure regeneration, similar questions and new exam questions prefer structured descriptions rendered as SVG by local templates. Circle templates distinguish major arcs, minor arcs and semicircle sides, falling back when the arc type and through point conflict. Grid templates preserve square cells, expand the canvas and wrap cell text as needed, falling back if complete labels cannot fit. Invalid descriptions fall back to compatible legacy SVG; an administrator should still check recognition and geometric relationships. Details, practice and exam figures support an enlarged viewer with mobile zoom. See [structured figures](doc/STRUCTURED_FIGURES.md) for supported types, validation and ongoing work. For a saved mistake with a figure, set **Figure display scale** (10–200%, default 100%) and **Figure alignment** (left / center / right, default center) on its details page; exams support these settings per question or across the paper. Saved settings apply to display, printouts and backups. Check the original photo with "View original image", or replace and add photos.
- **⭐ Difficulty stars**: on import AI rates difficulty from 1 to 5 stars following the star scale of a well-known Chinese math competition textbook series (1–2 stars: textbook and school extension, 3–4: regular math olympiad, 5: hardest competition problems). You can change it manually; questions with 4 stars or more go to paper B by default.
- **🏷️ Knowledge-point tags**: each notebook is created for a school stage (primary / junior high / senior high) and a subject (cannot be changed later). Primary school supports math, English and Chinese; the built-in Chinese chapters and knowledge points cover grades 1–6, junior high and senior high. AI picks tags from all knowledge points of that stage and subject. Custom tags are supported, and AI can re-tag the knowledge points and difficulty of one question or a whole notebook. Admins can import the PEP curriculum tag system (mainly math, also Chinese, English, physics, history, geography and morality & law; about 2,800 knowledge points) by uploading [topics.json](https://raw.githubusercontent.com/xiaoyang111222/cn-math-taxonomy/HEAD/data/topics.json) from [cn-math-taxonomy](https://github.com/xiaoyang111222/cn-math-taxonomy) in **Settings → User Management → PEP Curriculum Knowledge Points**. Once imported, a tag system can be chosen when creating a notebook. It coexists with the built-in system and cannot be changed after creation.

- **Right-angle condition scope**: basic geometry and dedicated circle diagrams share angle-name and right-angle assertion extraction. Only explicit conditions attached to that angle are checked against its coordinates, without borrowing a condition from the next angle or sentence. Supported forms include a preceding `right angle`, `90°`, `90.0度` and `90 degrees`, including a type and right-angle condition stated consecutively for the same angle. Negations, questions, proof goals and assumptions remain conservative. Values such as `190°` or `90.5°` are not truncated to `90°`, and four-point names are not truncated to three points. Explicit conflicts cause whole-figure or whole-group fallback without moving points or solving other angles. This is a limited right-angle check, not general angle verification.

- **Circle segment names and descriptions**: radii, chords and diameters use complete two-point names. Following descriptions such as `radius OB has length…` and preceding text such as `Given AB is a diameter` no longer suppress relation checks. Common Chinese wording with a classifier is also supported. Common questions, assumptions, quoted statements and proof goals around postfix relations remain conservative rather than becoming known conditions. Digits, subscripts, primes and case are preserved; three-point names are not truncated to two, and keywords inside ordinary English words are ignored. This applies to both basic circle geometry and dedicated circle diagrams, with whole-figure fallback on explicit conflicts. It improves relation extraction without solving natural-language lengths or supplying units.
- **Postfix circle ownership**: expressions such as `AB is a chord of circle O` and their Chinese equivalents check the specified circle rather than borrowing another circle or radius. Full circle names take priority over center-point names; duplicate names are not resolved by choosing the circle that fits the endpoints. Local ownership applies only to the current relation, while preceding circle scope keeps its existing rules. Common questions, assumptions and proof goals remain conservative, and unlabeled inner or outer circles are not inferred from size. Explicit conflicts trigger whole-figure or whole-group fallback without renaming or moving points or adding segments. Original images and manual figures remain available.
- **Question lengths and figure labels**: when the question explicitly states `AB=5 cm`, `AB has length 5 cm`, or the equivalent Chinese wording, a structured figure with a labeled segment for the same endpoints checks the exact value, unit conversion and reversed endpoint order. Repeated labels must agree. Finite decimals, ordinary and mixed fractions, and common metric units are supported for validation only; original wording is retained. Unitless numbers are compared only with other unitless numbers, without supplying missing units. Formula fragments, coefficients or operator suffixes, unknown expressions, area units, questions, assumptions and proof goals are not treated as known lengths. The renderer does not infer physical length from coordinates or fill missing labels; explicit conflicts trigger whole-figure or whole-group fallback.

- **Main-figure dimensions and orientation**: area and solid templates compare explicit dimensions following a clear main-figure statement with corresponding numeric labels, including Chinese or English prefixes and 2–4 item lists such as `length and width are 6 cm and 4 cm respectively` or `length, width and height are 4, 3 and 2 cm respectively`. List dimensions, order and values must map one-to-one; a unit stated only on the final value is shared only for that explicit list syntax, and other missing units are not inferred. Rectangles and cuboids may swap their two horizontal length/width assignments together when orientation is unspecified. Height and a trapezoid's upper/lower bases retain their roles; triangle vertex descriptions are not side lengths. Depth is compared only with explicitly identified depth labels, without assuming a horizontal or vertical direction. Ambiguous ownership, other objects introduced later, area/solid category mismatches and unknown expressions are handled conservatively. Original text is retained, values are not supplied, and drawing proportions do not determine physical lengths. Explicit conflicts cause whole-figure or whole-group fallback.

- **Cylinder and cone figures**: the structured `round_solid` template supports right circular cylinders and cones, deterministically projecting the relative radius and height into elliptical bases, hidden dashed arcs and tangent outlines. Radius, diameter and height have separate dimension lines; a cone's slant height labels its sloping edge rather than its axis. Explicit numeric labels check the radius/diameter relation and cone Pythagorean relation, as well as dimensions following a clear main-figure statement. Original units, fractions and unknowns are retained without solving answers. Extreme proportions or labels that cannot fit trigger whole-figure or whole-group fallback. Oblique solids, frustums, nets and composite solids are outside this template. No additional model requests are made; template checks do not verify source-image recognition.
- **Sphere figures**: the structured `sphere_geometry` template supports complete spheres with a fixed circular outline, solid front and dashed back equator, and separate radius/diameter dimension lines. Long English labels, mixed fractions and units use a fixed placement below the dimension line while retaining their source text and line association. Explicit radius and diameter values are checked for the two-times relation; unknowns remain unchanged without solving. Hemispheres, shells, sections, cutouts, composite solids and cross-figure physical-size comparison stay outside this template. Semantic conflicts or labels that cannot fit trigger whole-figure or whole-group fallback, with original images, manual figures and legacy SVG remaining available.

### Explanations and demos

- **🎬 SVG animated explanations**: AI generates step-by-step SVG animations of the solution that stay paused on the first frame when the page opens or the animation changes; click Play to start. The player supports play/pause, seeking, replay and full screen. Animation text follows the interface language; Chinese and English versions are kept separately, and switching the language shows the matching version automatically. On by default; turn it off in **Settings → General**.
- **🔊 Voice narration**: click the speaker icon in the player; the animation waits for each step to be read before moving on, and the speed is adjustable. Choose the browser voice or cloud TTS (see [Cloud voice narration](#-cloud-voice-narration)). Older animations without a narration script read the on-screen subtitles, or click **Add narration** to have AI write only the script while keeping the picture unchanged.
- **📐 GeoGebra demos**: for math and physics questions, AI can generate interactive GeoGebra figures. Off by default; turn it on in **Settings → General**.
- Generated animations and GeoGebra demos can be deleted (with confirmation).

### Review and practice

- **🔄 Practice similar questions**: generate variant questions (fill-in-the-blank or free response) on the same knowledge point, choose the difficulty and submit an answer: it is checked automatically (local matching checks identical conclusions only when no reasoning is required; proofs and justification questions go to AI to check the reasoning, and other answers are compared by AI with the reference answer), and you can change the result before saving. The most recently generated question and solution are kept for each mistake and shown directly next time; click Regenerate for a new one.
- **📈 Mastery probability**: AI estimates how likely you have mastered each question from the answer history of practice and exams. Questions fall into three states: **To Review** (no practice records yet), **Reviewing** (has records, probability below the mastered threshold) and **Mastered** (has records, probability at or above the threshold). The threshold is 50% by default and each user can adjust it in settings.
- **📅 Daily review**: students see questions each day until they answer each correctly four times in a row; a wrong answer resets the streak. Administrators' practice plan retains the 1, 2, 4, 7, 15 and 30-day intervals. The student **Review** page shows the consecutive-correct count and the current day's grading result.
- **🧾 Mistake exams**: draw questions at random by notebook, knowledge point and mastery, and turn them into a printable exam of similar questions. After finishing, enter results per question; they are added to the original question's answer history.
- **🖨️ Print mistakes**: print filtered questions with your choice of question text or original image, answer, analysis and knowledge points, adjust image scale and global/per-question blank space (per-question space is saved automatically), then print or save as PDF.

### Management and statistics

- **🔍 Filters**: filter by mastery, date range, knowledge point, grade and term, paper level and more; supports bulk actions and comparing the similarity of two questions.
- **📊 Statistics**: mastery rate, monthly trend and subject distribution for both mistakes and practice.
- **⏳ Background tasks**: the button at the bottom right shows the progress of long-running jobs such as recognition, AI generation, animation voice, bulk tagging and exam generation. Jobs keep running on the server after you leave the page.
- **💾 Import and export**: export or import data backups in **Settings**, including notebooks, questions, system and custom tags, practice and answer records, exams, personal preferences and synthesized cloud voice. Tags are restored by tag system and parent path, keeping identically named chapters and knowledge points under different grades separate and reconnecting questions to their specific tag nodes. Account credentials and AI settings are not included.
- **🌗 Dark mode**: the theme button in the top navigation bar switches between Auto (follow system), Light and Dark; Auto is the default. The choice is saved per account, so it carries over when you sign in on another device.
- **🕒 Application time zone**: Beijing time by default and changeable by administrators; dates and statistics follow the application time zone. See [TIME_ZONE.md](doc/TIME_ZONE.md) (Chinese).
- **🔑 One-time setup link**: fresh installs no longer ship an admin with a fixed password. On first start the server generates a setup link that works only once; open it to choose the admin email and password. The desktop and standalone Android apps open it automatically; on fnOS you enter the admin email and password in the install wizard instead; Docker, npm and source runs print it in the startup log (the token is also in `config/setup-token` in the data directory). Instances upgraded from earlier versions keep their accounts.
- **🧭 Setup wizard**: on first sign-in the admin goes through a wizard: change the default password (only for the default admin of earlier versions) → set up an AI provider (free MiniMax Code recommended) → create the first notebook. The last two steps can be skipped, and the wizard can be run again from **Settings → User Management**. Instances already in use are not interrupted after upgrading.
- **🔐 Multiple users and admin console**: sign-up and sign-in, with data isolated per user. New sign-ups are off by default (the sign-in page then hides the sign-up link and asks visitors to contact the administrator) and can be turned on under **Settings → User Management**, where admins can also cap daily AI use per user and see today's usage. Administrators open the admin console from **Settings → User Management** to view usage statistics and enable, disable or delete users. Sign-in and sign-up limit repeated failures to block password guessing.
- **🐞 Debug logs**: when something goes wrong, an admin turns on debug mode under "Settings → User Management", reproduces the problem, then exports the debug log (JSON) and sends it to the author. Debug mode records every server log, including `debug` level, plus frontend errors; API keys, passwords and tokens are removed on export. The log lives in memory only, debug mode turns off after 24 hours, and a restart clears it.
- **🔌 Openclaw integration**: an external Openclaw agent can upload question images in bulk via `POST /api/openclaw/batch-upload`; see [Environment variables](#-environment-variables).

## 🚀 Quick Start

Ordered from easiest to most hands-on. Fresh installs have no default account: the first start generates a one-time setup link where you choose the admin email and password, then the setup wizard helps you set up an AI provider and create your first notebook. The desktop and standalone Android apps open the link automatically; for Docker run `docker logs wrong-notebook 2>&1 | grep initialize`; npm and source runs print it in the terminal. If the link host is `localhost`, replace it with the server address when opening it from another device (or set `NEXTAUTH_URL`). Until an admin exists, the sign-in page shows these instructions too.

### Option 1: Installers (Windows / macOS / Linux / fnOS / Android / npm)

Download the package for your platform from the [download page](https://wrong-notebook.margrop.net/en/download/) (detects your OS and architecture) or from [Releases](https://github.com/margrop/wrong-notebook/releases), install it and open it:

| Platform | Package |
| :--- | :--- |
| Windows | `WrongNotebook-Win-Setup-<version>-x64.exe` (installer), `WrongNotebook-Win-Portable-<version>-x64.exe` (portable) |
| macOS | `WrongNotebook-Mac-<version>-arm64.dmg` (Apple silicon), `WrongNotebook-Mac-<version>-x64.dmg` (Intel) |
| Linux | `WrongNotebook-Linux-<version>-<arch>.AppImage`, `.deb` |
| fnOS | `WrongNotebook-FnOS-<version>-x86.fpk`, `WrongNotebook-FnOS-<version>-arm.fpk` |
| Android phone / tablet (standalone) | `WrongNotebook-Android-Phone-<version>.apk` (portrait), `WrongNotebook-Android-Tablet-<version>.apk` (rotates between portrait and landscape) |
| Android phone / tablet (client) | `WrongNotebook-Android-Client-Phone-<version>.apk`, `WrongNotebook-Android-Client-Tablet-<version>.apk` |

See the Windows [Code signing policy](doc/CODE_SIGNING.en.md) and [privacy policy](doc/PRIVACY.en.md). The project is applying to SignPath Foundation; currently published Windows installers remain unsigned. The maintainer's [setup guide](doc/WINDOWS_SIGNING.md) describes activation after approval.

> **macOS says the app is damaged or can't be opened**: the package is not signed by Apple. After dragging the app into Applications, run these commands in Terminal to remove the quarantine flag and re-sign it locally, then open it:
>
> ```bash
> xattr -cr /Applications/WrongNotebook.app
> codesign --force --deep --sign - /Applications/WrongNotebook.app
> ```

Or install with npm:

```bash
npm install -g wrong-notebook
wrong-notebook --port 3000
```

The npm package needs Node.js 22.15 or later and stores data in `~/.wrong-notebook` by default. The desktop app listens on `127.0.0.1` only; the fnOS package needs Node.js v24 from the fnOS app center and is served on port 39300. The standalone Android app includes the server and works right after installation. Data stays on the device (uninstalling the app deletes it, and it is excluded from Android system backup because it contains API keys, so export a backup in Settings before uninstalling or switching phones); on first launch it opens the one-time setup page where you create the admin account. It needs a 64-bit ARM device with Android 8.0 or later. The Android client does not include the server: on first launch, enter the address of a deployed server (for example `http://192.168.1.10:3000`); you can change the server under Settings → About. It needs Android 7.0 or later. Both apps support taking photos for upload, saving exported files and system printing, and can be installed side by side.

Data directories, default accounts and local builds are described in [INSTALL_PACKAGES.md](doc/INSTALL_PACKAGES.md) (Chinese).

### Option 2: Docker image (recommended for servers and NAS)

Every release publishes an image to GitHub Container Registry, `ghcr.io/margrop/wrong-notebook`, for `linux/amd64` and `linux/arm64`. Pull it directly; no source code needed.

| Image tag | Description |
| --- | --- |
| Exact versions such as `2026.10.20` | Recommended; upgrade when you choose |
| `2026.10` | Latest release of the month |
| `latest` | Latest stable release |

1. **Prepare directories and a secret**:

   ```bash
   mkdir -p wrong-notebook/data wrong-notebook/config
   cd wrong-notebook
   openssl rand -base64 32   # use the output as NEXTAUTH_SECRET
   ```

2. **Start the container** (either way):

   ```bash
   docker run -d --name wrong-notebook \
     --restart always \
     -e NEXTAUTH_SECRET="secret-from-previous-step" \
     -e NEXTAUTH_URL="http://your-ip-or-domain:3000" \
     -p 3000:3000 \
     -v "$(pwd)/data:/app/data" \
     -v "$(pwd)/config:/app/config" \
     ghcr.io/margrop/wrong-notebook:latest
   ```

   Or download [`docker-compose.yml`](docker-compose.yml) into the current directory, set `NEXTAUTH_SECRET` (and `NEXTAUTH_URL`), then run `docker compose up -d`.

3. **Sign in**: open `http://your-ip-or-domain:3000`.

4. **Upgrade**: pull the new image and recreate the container. Data stays in the mounted directories; startup runs database migrations and fills in missing built-in Chinese tags while preserving existing tag IDs and question links. Back up the `data/` directory before upgrading.

   ```bash
   docker compose pull && docker compose up -d
   # With docker run: docker pull the new image, docker rm -f wrong-notebook, then run the docker run command above again
   ```

Data lives in the mounted `data/` (SQLite database) and `config/` (AI settings saved from the web UI, cloud voice cache, etc.) directories. **Settings → About** and `/api/health` show the running version. For HTTPS, see the [HTTPS setup guide](doc/HTTPS_SETUP.md) (Chinese) and `docker-compose.https.yml`.

> The upstream image `ghcr.io/wttwins/wrong-notebook` **does not include** the features added in this repository. Use `ghcr.io/margrop/wrong-notebook`.

### Option 3: Run from source

1. **Requirements**: Node.js 22 or later (24 recommended) and npm.
2. **Clone and install dependencies**:

   ```bash
   git clone https://github.com/margrop/wrong-notebook.git
   cd wrong-notebook
   npm ci
   cp .env.example .env   # fill it in as described in Environment variables
   ```

3. **Initialize the database**: create the schema and the admin account, then import the system knowledge points (same as the Docker build):

   ```bash
   npx prisma migrate dev
   npx prisma db seed
   npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/rebuild-system-tags.ts
   ```

4. **Start the dev server**: `npm run dev`, then open `http://localhost:3000`.

### Option 4: Build the image from source

Build it yourself if you change the code or need unreleased changes. The build runs all tests inside the image and produces a production build:

```bash
docker build -t wrong-notebook:local .

docker run -d --name wrong-notebook \
  -e NEXTAUTH_SECRET="your_secret_key" \
  -p 3000:3000 \
  -v "$(pwd)/data:/app/data" \
  -v "$(pwd)/config:/app/config" \
  wrong-notebook:local
```

With `docker-compose.yml`, change `image` to `wrong-notebook:local`.

## ⚙️ AI and voice configuration

AI settings are changed in the web UI and take effect when saved, without restarting:

1. As an administrator, click the settings icon at the top right of the home page and open **AI Provider**.
2. Choose a provider and fill in the API key, base URL (or endpoint) and model (or deployment name). The provider links to its official API docs, and the API key and model fields link to how to get a key and the model list.
3. Click **Test connection** to check text and image recognition; on failure the provider's original error is shown. Settings are stored in `config/app-config.json` and take precedence over `.env`.
4. **Voice narration** further down the same page switches between the browser voice and a cloud voice. The **Prompts** tab lets you customize the prompt templates for recognition and similar-question generation.

AI settings, prompts, connection tests and model lists are admin-only. Regular users can only change their own preferences in **Settings → General**.

Grading checks equivalent results for calculation questions and the required reasoning for proofs and justification questions. Local matching only marks answers correct when no reasoning is required; other cases go to AI grading.

GeoGebra text, inequalities and caption parameters are checked against a shared command list; regeneration includes actual execution errors as feedback.

The application always supplies the output contract, field languages, grade scope and candidate-tag rules, including for older custom templates with missing variables. Recognition preserves the original question and student work; explanations and mistake analysis follow the interface language, while stored subject, grade and tag names remain unchanged. AI tags are filtered against the candidate list and deduplicated; manually added tags are unaffected. Mastery evaluation includes its evaluation time and practice intervals.

### Supported AI providers

The official Chinese model channels call each vendor's OpenAI-compatible API, so only an API key is required; when the base URL and model are left empty, the defaults below are used. For the international site, change the base URL to its address.

| Provider | Recommended setup | Default base URL | Default model |
| :--- | :--- | :--- | :--- |
| MiniMax | [MiniMax platform](https://platform.minimax.io) | `https://api.minimax.cn/v1` (international `https://api.minimax.io/v1`) | `MiniMax-M3.1-Flash` |
| MiniMax Code OAuth | **Free account**, browser sign-in; see [below](#minimax-code-oauth) | Fixed endpoint | `MiniMax-M3.1-Flash` |
| Zhipu GLM | [Z.ai platform](https://z.ai) | `https://open.bigmodel.cn/api/paas/v4` (international `https://api.z.ai/api/paas/v4`) | `glm-5.3-flash` |
| DeepSeek | [DeepSeek platform](https://platform.deepseek.com) | `https://api.deepseek.com` | `deepseek-v4-flash` |
| Kimi | [Kimi platform](https://platform.kimi.com) | `https://api.moonshot.cn/v1` (international `https://api.moonshot.ai/v1`) | `kimi-k3.1-pro` |
| Qwen | [Alibaba Cloud Model Studio](https://bailian.console.aliyun.com), Token Plan recommended | `https://token-plan.cn-beijing.maas.aliyuncs.com/compatible-mode/v1` (pay-as-you-go `https://dashscope.aliyuncs.com/compatible-mode/v1`) | `qwen3.8-max` |
| StepFun | [StepFun platform](https://platform.stepfun.com), Step Plan recommended | `https://api.stepfun.com/step_plan/v1` (pay-as-you-go `https://api.stepfun.com/v1`, international `https://api.stepfun.ai/v1`) | `step-5-preview` |
| Volcengine Doubao | [Volcengine Ark](https://console.volcengine.com/ark), pay-as-you-go | `https://ark.cn-beijing.volces.com/api/v3` (international `https://ark.ap-southeast.bytepluses.com/api/v3`) | `doubao-seed-evolving` |
| Volcengine Agent Plan | Dedicated [Agent Plan](https://ark.volcengine.com/region:cn-beijing/docs/82379/2160841?lang=zh) key; the plan includes Doubao speech synthesis | `https://ark.cn-beijing.volces.com/api/plan/v3` | `doubao-seed-evolving` |
| Volcengine Coding Plan | [Coding Plan](https://www.volcengine.com/docs/82379/1928261), Ark API key | `https://ark.cn-beijing.volces.com/api/coding/v3` (do not change it to `/api/v3`, which is not counted toward the plan) | `doubao-seed-evolving` |
| Volcengine (free trial) | **Free inference quota** for new users; see [below](#volcengine-free-trial) | `https://ark.cn-beijing.volces.com/api/v3` | `doubao-seed-evolving` |
| Anthropic and compatible APIs | [Claude Console](https://platform.claude.com/) | `https://api.anthropic.com` (without `/v1`) | `claude-sonnet-5-5` |
| Azure OpenAI | Azure portal → OpenAI resource → Keys and Endpoint | Your resource endpoint and deployment name | Deployment name |
| OpenAI and compatible APIs | [OpenAI Platform](https://platform.openai.com/api-keys); several configurations can be added and switched | `https://api.openai.com/v1` | `gpt-6.1-sol` |
| Google Gemini | [Google AI Studio](https://aistudio.google.com/apikey) | Official URL | `gemini-2.5-flash` (`gemini-3.8-flash` recommended) |

> **Compatible APIs**: the OpenAI provider works with any third-party service that implements the OpenAI API format (such as SiliconFlow), and the Anthropic provider with services that implement the Messages API. Set the base URL to the service's address and enter the platform's full model ID. Thinking output from reasoning models is ignored.

#### MiniMax Code OAuth

**Free MiniMax accounts are supported**: sign in with a MiniMax Code account in the browser. No API key or paid plan is needed.

- **Automatic daily check-in**: once signed in, the app checks in every day and collects the MiniMax Code check-in credits (streaks earn more), so you don't need to open the client.
- **Uses free credits**: AI calls such as recognition, explanations, similar-question practice and grading use the account's free credits. The remaining credits are shown on the settings page.
- **Default model `MiniMax-M3.1-Flash`**: tested and working, with image input; `MiniMax-M3`, `MiniMax-M2.7` and others are also available.

To set it up, choose MiniMax Code OAuth in "Settings → AI Provider", click "Sign in with browser" and finish authorizing on the MiniMax page that opens. The settings page shows the login status, the remaining credits and whether today's check-in was done automatically.

The credentials are stored in `minimax-code.json` in the server's config directory (next to `app-config.json`, not included in data backups), and the access token is renewed automatically before it expires. Once signed in, the server checks every hour and collects the MiniMax Code daily check-in credits if today's check-in (Beijing time) has not been done yet. You can turn auto check-in off or check in right away on the settings page. This channel uses the sign-in of the MiniMax Code desktop client (OAuth device authorization) rather than an official open API, so MiniMax may change or restrict it at any time. Follow MiniMax's terms of service.

#### Volcengine (free trial)

Every Volcengine account gets a [free inference quota](https://www.volcengine.com/docs/82379/1399514) for each model (500,000 tokens per model, per the official docs). Turn on worry-free trial mode under Activation Management in the Ark console: calls only use the free quota and pause when it is nearly used up, so you are never charged. Choose the **Volcengine (free trial)** channel and enter your Ark API key. To keep going after the quota runs out, verify your identity and switch to the **Volcengine Doubao** channel or the matching plan channel.

### 🔊 Cloud voice narration

Animation narration uses the browser's voice by default (free, but stiff). Admins can switch to cloud TTS (natural, just like a real person) under **Settings → AI → Voice narration**:

| Cloud voice | API key | Default model / voice |
| :--- | :--- | :--- |
| MiniMax (M Plan recommended) | Shared with the MiniMax channel | `speech-2.8-hd` / `male-qn-jingying` |
| Qwen (Token Plan recommended) | Shared with the Qwen channel | `qwen-audio-3.0-tts-plus` / `longanlufeng` |
| Zhipu GLM-TTS (GLM Coding Plan recommended) | Shared with the Zhipu GLM channel | `glm-tts` / `xiaochen` |
| StepFun (Step Plan recommended) | Shared with the StepFun channel | `stepaudio-2.5-tts` / `qingniandaxuesheng` |
| Volcengine Doubao Speech (free trial available; resource pack recommended) | Its own Doubao Speech API key | `seed-tts-2.0` / `zh_male_yangguangqingnian_uranus_bigtts` |
| Volcengine Agent Plan (counts toward the plan) | Shared with the Agent Plan channel | `seed-tts-2.0` / `zh_male_yangguangqingnian_uranus_bigtts` |
| OpenAI | Optional; leave empty to use the active OpenAI configuration | `gpt-4o-mini-tts` / `cedar` |

- The default voice is a young male voice that sounds natural, clear and slightly techy, without a broadcast tone. Model, voice and endpoint can be changed; each field links to the provider's docs or voice list, and **Save and preview** saves first and then reads a sample.
- The server normalizes speech to about -15 LUFS and caches it as MP3, so each segment is synthesized once. Turning on narration synthesizes the whole animation at once as a background task, animations with generated voice open with narration on, and existing animations can **Regenerate voice**.
- Synthesized voice is included in data export and import, and the player falls back to the browser's voice if cloud voice fails. Synthesis uses the speech provider's quota and does not count toward the per-user daily AI limit.

See [AI configuration · Cloud voice narration](doc/wiki/en/AI-Configuration-en.md#cloud-voice-narration) in the wiki for each provider's API details.

### Model requirements

The selected model must meet these requirements, or some features will fail or work poorly:

| Requirement | Used by | Notes |
| :--- | :--- | :--- |
| **Image input (multimodal)** | Recognizing photos and screenshots, AI redrawing figures, regenerating solutions when an original image exists | Text-only models can only be used with text input; image recognition will fail |
| **Accurate figure descriptions and SVG code** | Question figures, figures in similar questions and exams, SVG animated explanations | Common figures prefer structured descriptions rendered by local templates; fallback figures and animations still depend on the model's SVG skills. **No image-generation model is called**; structured rendering cannot correct every recognition error |
| **Long single outputs** | SVG animated explanations (16384-token limit), question recognition with figures (8192-token limit) | A truncated output is retried once with the model's maximum output (the official limit for known models; unknown models try 65536 first and, if the API rejects it, retry with the limit read from the error). With a maximum output below 16K, animated explanations often fail |
| **Strict output format** | All AI features | Results are parsed from tags such as `<answer_text>` and `<svg_animation>` or from JSON; a mismatch shows an error saying the AI response format is invalid and the model may be incompatible |
| **Valid LaTeX** | Questions, answers, analyses | Formulas must render in KaTeX; use **Fix LaTeX** on the details page if there are syntax errors |
| **Strong math reasoning** | Solutions, mistake analysis, difficulty stars, mastery estimates | Reasoning (thinking) models work; their thinking output is ignored. If thinking takes long, administrators can raise **AI Analysis Timeout** in **Settings → General** |

## 🔧 Environment variables

The most common variables are below; see the collapsed table and [`.env.example`](.env.example) for the full list. AI settings can also be entered in the web UI after signing in, and those take precedence.

| Variable | Description |
| :--- | :--- |
| `NEXTAUTH_SECRET` | Session encryption secret; required in production. Generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | The URL users visit, e.g. `http://your-domain:3000` |
| `DATABASE_URL` | SQLite database path; `file:./dev.db` from source, `file:/app/data/dev.db` in Docker |
| `AI_PROVIDER` | AI provider, `minimax` by default; see the full list for values |
| `<PROVIDER>_API_KEY` | The provider's API key, e.g. `MINIMAX_API_KEY`, `QWEN_API_KEY`, `OPENAI_API_KEY` |
| `TTS_MODE` | How animation narration is voiced, `browser` (browser voice) by default |
| `ALLOW_REGISTRATION` | Whether sign-ups are open, `false` by default |
| `AI_DAILY_LIMIT` | Daily AI actions per regular user, `0` (unlimited) by default |
| `AI_CONCURRENCY_LIMIT` | Concurrent AI calls per model, `5` by default; further calls queue |

<details>
<summary><strong>Full list of environment variables</strong></summary>

**Basics**

| Variable | Description | Default | Notes |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | Database URL | Source: `file:./dev.db`; Docker: `file:/app/data/dev.db` | SQLite database path |
| `NEXTAUTH_SECRET` | Auth secret | None | Encrypts sessions; required in production. Generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Public URL | None | The URL users visit, e.g. `http://your-domain:3000` |
| `AUTH_TRUST_HOST` | Trust host header | `true` in the Docker image | When `true`, the URL is inferred from the request; suits Docker and reverse proxies |
| `LOG_LEVEL` | Log level | `debug` in development / `info` in production | `trace`, `debug`, `info`, `warn`, `error` or `fatal`; see [LOGGING_GUIDE.md](doc/LOGGING_GUIDE.md) (Chinese) |
| `DEBUG_DB` | SQL logs | `false` | When `true`, logs database queries |
| `HTTP_PROXY` / `HTTPS_PROXY` | Proxy | None | Proxy for requests to AI services |
| `ALLOW_REGISTRATION` | Allow sign-ups | `false` | When `true`, registration is open by default; the switch saved by an admin under **Settings → User Management** takes precedence |
| `AI_DAILY_LIMIT` | Daily AI limit per user | `0` (unlimited) | AI actions each regular user can start per day; admins are not limited. The value saved under **Settings → User Management** takes precedence |
| `AI_CONCURRENCY_LIMIT` | AI concurrency per model | `5` | How many AI calls the same provider, address and model may run at once (1–100). Further calls wait in a queue, avoiding 429 errors from the provider. The value saved under **Settings → User Management** takes precedence |
| `TTS_MODE` | How animation narration is voiced | `browser` | `browser` uses the browser's voice; `minimax`, `qwen`, `glm`, `stepfun`, `volcengine`, `volcengine-agent` or `openai` uses a cloud voice with that channel's API key (Doubao Speech uses `VOLCENGINE_TTS_API_KEY`; OpenAI uses the active OpenAI configuration). The value saved under **Settings → AI → Voice narration** takes precedence |

**AI** (settings saved in the web UI take precedence over environment variables)

| Variable | Description | Default | Notes |
| :--- | :--- | :--- | :--- |
| `AI_PROVIDER` | AI provider | `minimax` | `minimax`, `minimax-code`, `glm`, `deepseek`, `kimi`, `qwen`, `stepfun`, `volcengine`, `volcengine-agent`, `volcengine-coding`, `volcengine-free`, `anthropic`, `azure`, `openai` or `gemini` |
| `MINIMAX_API_KEY` / `MINIMAX_BASE_URL` / `MINIMAX_MODEL` | MiniMax | URL `https://api.minimax.cn/v1`, model `MiniMax-M3.1-Flash` | URL and model are optional |
| `MINIMAX_CODE_MODEL` | MiniMax Code model | `MiniMax-M3.1-Flash` | The account signs in from the web settings; no API key needed |
| `MINIMAX_CODE_AUTO_CHECKIN` | MiniMax Code daily auto check-in | `true` | Set to `false` to turn it off |
| `GLM_API_KEY` / `GLM_BASE_URL` / `GLM_MODEL` | Zhipu GLM | URL `https://open.bigmodel.cn/api/paas/v4`, model `glm-5.3-flash` | URL and model are optional |
| `DEEPSEEK_API_KEY` / `DEEPSEEK_BASE_URL` / `DEEPSEEK_MODEL` | DeepSeek | URL `https://api.deepseek.com`, model `deepseek-v4-flash` | URL and model are optional |
| `KIMI_API_KEY` / `KIMI_BASE_URL` / `KIMI_MODEL` | Kimi | URL `https://api.moonshot.cn/v1`, model `kimi-k3.1-pro` | URL and model are optional |
| `QWEN_API_KEY` / `QWEN_BASE_URL` / `QWEN_MODEL` | Qwen | URL `https://token-plan.cn-beijing.maas.aliyuncs.com/compatible-mode/v1` (Model Studio Token Plan), model `qwen3.8-max` | Pay-as-you-go keys use `https://dashscope.aliyuncs.com/compatible-mode/v1` |
| `STEPFUN_API_KEY` / `STEPFUN_BASE_URL` / `STEPFUN_MODEL` | StepFun | URL `https://api.stepfun.com/step_plan/v1` (Step Plan), model `step-5-preview` | Pay-as-you-go keys use `https://api.stepfun.com/v1`; international `https://api.stepfun.ai/v1` |
| `VOLCENGINE_API_KEY` / `VOLCENGINE_BASE_URL` / `VOLCENGINE_MODEL` | Volcengine Doubao | URL `https://ark.cn-beijing.volces.com/api/v3`, model `doubao-seed-evolving` | Pay-as-you-go; with an Agent Plan or similar subscription, choose the matching plan channel; international `https://ark.ap-southeast.bytepluses.com/api/v3` |
| `VOLCENGINE_AGENT_API_KEY` / `VOLCENGINE_AGENT_BASE_URL` / `VOLCENGINE_AGENT_MODEL` | Volcengine Agent Plan | URL `https://ark.cn-beijing.volces.com/api/plan/v3`, model `doubao-seed-evolving` | The plan's dedicated API key from the Agent Plan page; the plan includes Doubao speech synthesis |
| `VOLCENGINE_CODING_API_KEY` / `VOLCENGINE_CODING_BASE_URL` / `VOLCENGINE_CODING_MODEL` | Volcengine Coding Plan | URL `https://ark.cn-beijing.volces.com/api/coding/v3`, model `doubao-seed-evolving` | Ark API key; do not change it to `/api/v3` (not counted toward the plan); the plan does not include speech synthesis |
| `VOLCENGINE_FREE_API_KEY` / `VOLCENGINE_FREE_BASE_URL` / `VOLCENGINE_FREE_MODEL` | Volcengine (free trial) | URL `https://ark.cn-beijing.volces.com/api/v3`, model `doubao-seed-evolving` | Free inference quota for new users; with worry-free trial mode on, calls pause when it runs out |
| `VOLCENGINE_TTS_API_KEY` | Doubao Speech API key | None | Used when cloud voice is Volcengine Doubao Speech; different from the Volcengine Ark key |
| `ANTHROPIC_API_KEY` | Anthropic API key | None | From the [Claude Console](https://platform.claude.com/) |
| `ANTHROPIC_BASE_URL` | API URL | `https://api.anthropic.com` | For compatible services, use the URL without `/v1` |
| `ANTHROPIC_MODEL` | Model | `claude-sonnet-5-5` | e.g. `claude-opus-5-5`, `claude-haiku-5-5` |
| `AZURE_OPENAI_API_KEY` | Azure API key | None | From the Azure portal |
| `AZURE_OPENAI_ENDPOINT` | Azure endpoint | None | e.g. `https://xxx.openai.azure.com` |
| `AZURE_OPENAI_DEPLOYMENT` | Deployment name | None | The deployment name configured in Azure |
| `AZURE_OPENAI_API_VERSION` | API version | `2024-02-15-preview` | |
| `AZURE_OPENAI_MODEL` | Model name | `gpt-4o` | Display only |
| `OPENAI_API_KEY` | OpenAI API key | None | From [OpenAI Platform](https://platform.openai.com/api-keys) |
| `OPENAI_BASE_URL` | OpenAI API URL | `https://api.openai.com/v1` | Set to the provider's URL for compatible services |
| `OPENAI_MODEL` | OpenAI model | `gpt-6.1-sol` | For compatible services, use the platform's model ID |
| `GOOGLE_API_KEY` | Gemini API key | None | From [Google AI Studio](https://aistudio.google.com/apikey) |
| `GEMINI_BASE_URL` | Gemini API URL | Official URL | Usually unchanged |
| `GEMINI_MODEL` | Gemini model | `gemini-2.5-flash` | `gemini-3.8-flash` recommended |

**Openclaw integration** (optional)

| Variable | Description | Default | Notes |
| :--- | :--- | :--- | :--- |
| `OPENCLAW_API_URL` | Openclaw agent URL | None | URL of your local Openclaw agent |
| `OPENCLAW_API_KEY` | Openclaw API key | None | Used when calling the Openclaw agent |
| `OPENCLAW_TIMEOUT` | Timeout (ms) | `30000` | |
| `OPENCLAW_AUTH_MODE` | Auth mode | `credentials` | `credentials` (username and password) or `apikey` |
| `OPENCLAW_INTEGRATION_API_KEY` | This app's API key | None | Only for `apikey` mode, used by Openclaw to call this app. Generate with `openssl rand -hex 32` |

When adding environment variables, update `.env.example` as well.

</details>

## 📚 More

### PWA (add to home screen)

Add the app to your phone's or tablet's home screen to run it full screen and open it with one tap. Tablets can use it in landscape.

- **iPhone / iPad (Safari)**: tap **Share** at the bottom → **Add to Home Screen**.
- **Android (Chrome)**: tap the **menu** at the top right → **Add to Home screen** or **Install app**. You can also install the [Android app](#option-1-installers-windows--macos--linux--fnos--android--npm).

When served over HTTPS (or `localhost`), a service worker caches scripts, styles and icons so the app opens faster, and shows an offline page when the network is down. Questions, statistics and other data always come from the server and are not cached offline.

### Screen capture (HTTPS required)

Screen capture requires a secure browser context (HTTPS). When running in Docker or on a LAN, follow the **[HTTPS setup guide](doc/HTTPS_SETUP.md)** (Chinese) to enable the built-in HTTPS support.

### Tech stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router) + [React 19](https://react.dev/) + TypeScript
- **Database**: [SQLite](https://www.sqlite.org/) (via [Prisma 5](https://www.prisma.io/))
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) + [Radix UI](https://www.radix-ui.com/) (shadcn/ui-style components)
- **Formulas**: [KaTeX](https://katex.org/) (react-markdown + remark-math)
- **AI**: MiniMax / MiniMax Code (browser sign-in) / Zhipu GLM / DeepSeek / Kimi / Qwen / StepFun / Volcengine Doubao (including Agent Plan, Coding Plan and a free trial) / Anthropic (and compatible APIs) / Azure OpenAI / OpenAI (and compatible APIs) / Google Gemini
- **Auth**: [NextAuth.js v4](https://next-auth.js.org/)
- **Testing**: Vitest (unit, integration), Playwright (E2E)

### Development and testing

```bash
npm run lint                # ESLint (fails on any warning)
npm run test:unit           # Unit tests
npm run test:integration    # Integration tests
npm test                    # All Vitest tests
npm run test:coverage       # Test coverage (fails below the minimum thresholds)
npm run test:e2e            # Isolated app, migrated test database and local AI mock; no real API key
bash scripts/ci.sh          # Full CI (Node.js 22+, Python 3, includes production build)
```

GitHub CI for `main` and pull requests also uses the production Dockerfile to run tests and production builds on native amd64 and arm64 runners, without publishing images. `.dockerignore` keeps the `e2e/support` modules reused by unit tests while excluding browser test cases and test output from the build context.

The E2E launcher copies the app and dependencies into a system temporary directory, applies migrations, creates test accounts and builds the production app. Browser tests use fixed responses from a local AI service, with separate configuration and a temporary SQLite database. Reports are printed at the end. Filter cases with `npm run test:e2e -- --grep E2E-M01`. See the [E2E design and acceptance criteria](doc/E2E_MOCK_AI_TEST_DESIGN.md).

After changing `prisma/schema.prisma`, create a migration with `npx prisma migrate dev --name <name>` and commit it; migrations must be compatible with existing data. See [AGENTS.md](AGENTS.md) for more development conventions.

### Utility scripts

The `scripts/` directory contains maintenance and debugging scripts, for example:

- **Reset a password**: `node scripts/reset-password.js <email> <new-password>`
- **Restore the default admin role**: `node scripts/seed-admin.js` (only restores the admin role and re-enables an existing `admin@localhost`; when no admin exists, restarting the server prints a new setup link in the log)
- **Rebuild system knowledge points**: `npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/rebuild-system-tags.ts` (keeps custom tags and question links; back up before running in production)
- **Fill in Chinese knowledge points**: `npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/seed-chinese-primary.ts` (uses the same curriculum source as the app, adds missing built-in Chinese tags and updates their curriculum order while preserving tag IDs, question links, custom tags and other tag systems; safe to repeat). Docker and installation packages run the compiled `dist-scripts/scripts/seed-chinese-primary.js` at startup, so existing installations do not need a full tag rebuild.
- **Import PEP curriculum knowledge points**: the command-line equivalent of **Settings → User Management → PEP Curriculum Knowledge Points**. Download [topics.json](https://raw.githubusercontent.com/xiaoyang111222/cn-math-taxonomy/HEAD/data/topics.json) to `scripts/data/cn-math-taxonomy-topics.json`, then run `npx tsx scripts/seed-cnm-tags.ts` (or pass the file path as an argument; imported incrementally as a separate `cnm` tag system without touching the built-in system or existing questions; safe to repeat).
- **Inspect the database**: `node scripts/check-db-users.js`, `node scripts/check-db-data.js`

### Documentation

For usage, deployment and FAQ, see the [Wiki in English](https://github.com/margrop/wrong-notebook/wiki/Home-en) (also available in [Chinese](https://github.com/margrop/wrong-notebook/wiki)). The topic documents below are mostly written in Simplified Chinese.

| Document | Content |
| :--- | :--- |
| [INSTALL_PACKAGES.md](doc/INSTALL_PACKAGES.md) | npm, desktop, fnOS and Android packages and builds |
| [HTTPS_SETUP.md](doc/HTTPS_SETUP.md) | HTTPS setup (needed for screen capture) |
| [TIME_ZONE.md](doc/TIME_ZONE.md) | Application time zone |
| [LOGGING_GUIDE.md](doc/LOGGING_GUIDE.md) | Logging |
| [MARKDOWN_GUIDE.md](doc/MARKDOWN_GUIDE.md) | Markdown and formulas |
| [TABLE_RECOGNITION.md](doc/TABLE_RECOGNITION.md) | Table recognition |
| [PROJECT_OVERVIEW.md](doc/PROJECT_OVERVIEW.md), [operational_flow.md](doc/operational_flow.md) | Project structure and workflows (partly predates features added in this repository) |
| [release-guide.md](doc/release-guide.md) | Releasing |
| [BRANCH_WORKFLOW.md](doc/BRANCH_WORKFLOW.md) | Public mainline and pre-push checks |
| [setup-wsl-network.md](doc/setup-wsl-network.md) | WSL networking |

## 💬 Community and contributing

To ask questions, share how you use the app or suggest ideas, join the QQ group **964325781** (conversations are mainly in Chinese), or scan the QR code below with QQ. Please still report bugs and feature requests in [Issues](https://github.com/margrop/wrong-notebook/issues) so they can be tracked. Before posting screenshots, hide your child's name, school, account details and server addresses.

<img src="doc/images/qq-group.webp" alt="QR code for the wrong-notebook QQ user group, group number 964325781" width="240">

You can also follow the author on X at [@MargropMe](https://x.com/MargropMe) for updates or to send a message.

Issues and pull requests are welcome. Please read the [contributing guide](CONTRIBUTING.md) (Chinese) and the [code of conduct](CODE_OF_CONDUCT.md). For questions and bug reports, see [getting help](SUPPORT.md). Report security vulnerabilities privately as described in the [security policy](SECURITY.md). See the [changelog](CHANGELOG.md) (Chinese) for changes in each stable release.

## 📄 License

[MIT License](LICENSE)

© 2026 margrop. This project extends [wttwins/wrong-notebook](https://github.com/wttwins/wrong-notebook); copyright in the original code remains with its author.
