# Electron translation style guide

This guide covers the Electron docs, blog and website UI strings that are translated on [Crowdin][]. It is for translators and proofreaders, and for the model agents that some maintainers use to draft and check translations.

- **Part 1** applies to every language.
- **Part 2** adds rules for each content type.
- **Part 3** holds each language's own decisions. It overrides Parts 1–2 wherever they conflict.

Translations are published on `electronjs.org/<locale>`, so they have to be accurate, natural and technically correct for developers.

## Status

This guide was written in December 2026 from the approved translations in Crowdin, with models drafting the language sections.

- **French:** settled with a maintainer, and used to translate and review the French docs and blog.
- **Japanese:** used to translate and review the Japanese docs, blog and UI. Not yet reviewed by a fluent speaker.
- **Simplified Chinese, Spanish, German, Russian, Brazilian Portuguese:** not yet reviewed by a fluent speaker.

Entries marked "model decision" weren't settled by approved Crowdin strings. A model chose them from that language's established technical-writing conventions. If you are fluent in a language and disagree with its section, please open a pull request that changes it.

---

## Part 1: Rules for every language

### Hard rules

Breaking one of these can break the page or the links on it, so a translation that breaks one shouldn't be approved.

1. Keep these **byte-identical** to the English:
   - every inline code span `` `...` ``
   - every URL
   - every HTML tag, with all its attributes (`<br />`, `<sup>`, `<kbd>`, `<details>`)
   - every HTML entity (`&lt;`, `&amp;`)
   - every Markdown link target `(...)`

   Translate only the visible link text `[...]` and the contents of tags. Never translate what's inside a code span.

2. The _multiset_ of code spans, URLs, tags and entities must match the English exactly. Don't add or drop any, and don't add backticks that the English doesn't have.
3. **Code strings** (JS, shell, JSON, C++, Objective-C, Swift, Python, YAML…): copy them byte for byte and translate **only** the `//` and `#` comments. You may leave `/* */` comments in English. Never translate string literals, identifiers, option or enum values, or console output.
4. If a string is entirely untranslatable, copy the English exactly. That covers a bare URL, a version number, a list of PR links, an identifier, a filename, a person's name or handle, and a date.
5. **Never translate:**
   - API, module, class, method, event, property and option names, and type names (`string`, `boolean`, `Object`, `Promise<…>`)
   - CLI flags
   - product and project names: Electron, Chromium, Node.js, V8, npm, GitHub, VS Code, Windows, macOS, Linux, Squirrel, Fiddle, Electron Forge, Touch Bar…
   - people's names
   - certificate names such as "Developer ID Application"
   - titles of external talks, podcasts and papers
6. In front-matter-like strings, never translate slugs, dates, author handles, ids or tag keys. **Do** translate titles and descriptions.
7. Keep these markers exactly as written and in the same position:
   - GitHub alerts: `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`
   - Docusaurus admonitions: `:::note`, `:::tip`, `:::info`, `:::warning`, `:::caution`, `:::danger`

   Translate the optional title after an admonition marker (`:::tip Further reading`).

8. Keep the Markdown markers (`**`, `_`, `#`, list markers, `|` table pipes) the same as in the English. Don't add admonitions or other MDX syntax. **Never write a bare `<` or `{` in prose**, because MDX parses them as JSX. Rephrase instead.
9. Keep any leading and trailing whitespace. Content-type rules for line breaks are in Part 2.
10. Keep `{placeholders}` byte-identical.
11. Each string must be in the target language and script only.

### Translating well

- Many strings are fragments, such as a list item, a table cell, or one part of a sentence split across strings. Translate the fragment as it is and don't complete it.
- Stay consistent with the approved translations around a string, unless they contradict this guide.
- Translate meaning, not words. Watch technical verbs (resolves/rejects, emitted, fires, returns), negations, conditions and platform restrictions.
- Avoid calques and wording that reads like machine translation, but don't rewrite for taste.

### When something looks wrong

- **Terminology doubts:** if you're unsure of a term that isn't in your language's terminology table, translate it as well as you can and leave a comment on the string in Crowdin.
- **Broken source strings:** if an English source string looks broken (a sentence split mid-way, a markup error, a factual mistake), don't correct it in the translation. Fix it at the source: open a pull request on [electron/electron][] for the docs, or on this repository for the blog and the UI.

### Shared concepts (each language gives its term in Part 3)

These recur across pages and must be translated the same way everywhere:

main process, renderer process, preload script, utility process, context isolation, sandbox, code signing, notarization, native module / native addon, wrapper, callback, thread / thread-safe, child process, garbage collection, support (a platform or feature), breaking change, deprecated, feature, release, end-of-life, frameless window, taskbar, system tray, clipboard, crash reporter, CLI switch vs Chromium/V8 flag, issue (GitHub), pull request, maintainer, contributor, upstream, userland, app / desktop app, cross-platform, web contents, Promise (in prose), token / prompt (LLM).

Always keep these as they are: ASAR, IPC, IME, MAS, OSR, CRT, DMG, MSI, Mojo, V8, webview, DevTools, Squirrel.

---

## Part 2: Rules for each content type

### Docs (`docs/latest/**`)

- Keep the **same line breaks and the same indentation on each line** as the English, because strings inside list items depend on indentation. Don't reflow multi-line strings.
- API reference pages are very repetitive. Translate these recurring headings and patterns the same way every time, using the house-style list for your language in Part 3:
  - section headings: Events, Methods, Properties, and their Instance and Static forms
  - "Event: 'x'", "Class: X", "Process: …", "X Object"
  - "Returns `T` - …", "Emitted when …", "(optional)", "Defaults to X"
  - the `_Experimental_` and `_Deprecated_` tags
- Copy headings that are only an API call (`win.setBounds(bounds)`) or an identifier as they are.
- `_Readonly_` and the platform tags (`_macOS_`, `_Windows_`, `_Linux_`) stay in English.

### Blog (`blog/**`)

- You can reflow text: the number of line breaks doesn't have to match.
- Inside the single-quoted values in `tags.yml` (`'Blog posts about ...'`), keep the wrapping quotes and write apostrophes as `’` (U+2019), never `'`, so the YAML doesn't break.
- Release posts follow fixed patterns, such as "Electron X has been released!", "Stack Changes", "New Features and Improvements", "What's Next", "Added X.", "Fixed X.", "Removed: X". Use your language's house style for them.

### Website UI (`code.json`, `current.json`)

- Strings are short labels. Match the UI conventions of your language and keep `{placeholders}` intact.

---

## Part 3: Decisions for each language

Where a language section and Parts 1–2 disagree, the language section wins. When an existing approved translation is acceptable, prefer it over a new wording so pages stay consistent.

**Line breaks in Chinese and Japanese docs:** keep the English number of line breaks (Part 2), but place each break next to Latin text, code or full-width punctuation, never between two CJK characters, where Markdown renders it as a stray space.

### French (fr)

**Terminology**

| English                            | French                                                                                             |
| ---------------------------------- | -------------------------------------------------------------------------------------------------- |
| main process                       | processus principal                                                                                |
| renderer process                   | processus de rendu                                                                                 |
| preload script                     | script de préchargement                                                                            |
| utility process                    | utility process                                                                                    |
| context isolation                  | isolation du contexte                                                                              |
| sandbox / sandboxed                | sandbox / en sandbox                                                                               |
| code signing / notarization        | signature de code / notarisation                                                                   |
| native module / native addon       | module natif / addon natif (masc.)                                                                 |
| wrapper / to wrap                  | wrapper / encapsuler                                                                               |
| callback (prose)                   | fonction de rappel (`callback` stays when it's a parameter name)                                   |
| thread / thread-safe               | thread / thread-safe                                                                               |
| process / child process            | processus / processus enfant                                                                       |
| garbage collection                 | ramasse-miettes ("récupéré par le ramasse-miettes")                                                |
| support (verb)                     | prendre en charge / prise en charge. Never "supporter".                                            |
| breaking change(s)                 | changement(s) majeur(s)                                                                            |
| deprecated                         | obsolète (`_Obsolète_`, "(obsolète)")                                                              |
| feature                            | fonctionnalité                                                                                     |
| release                            | version (the act of releasing: "sortie")                                                           |
| stable / beta / alpha / nightly    | stable / bêta / alpha / nightly                                                                    |
| end-of-life / end of support       | fin de vie / fin du support                                                                        |
| frameless window                   | fenêtre sans cadre                                                                                 |
| taskbar / system tray              | barre des tâches / zone de notification (`Tray` stays)                                             |
| clipboard                          | presse-papiers                                                                                     |
| crash reporter                     | rapporteur de plantage                                                                             |
| CLI switch / Chromium flag         | option / flag                                                                                      |
| bug / issue tracker                | bogue / outil de suivi des problèmes                                                               |
| GitHub issue                       | problème (masc.), "problème GitHub" if ambiguous. Never "ticket".                                  |
| pull request, upstream, userland   | keep in English                                                                                    |
| maintainer / contributor           | mainteneur / contributeur, contributrice                                                           |
| app / desktop app / cross-platform | application / application de bureau / multiplateforme                                              |
| web contents                       | contenu web                                                                                        |
| Promise (prose)                    | promesse (fem.); `Promise` only as code. States: en attente, complétée, rompue/rejetée, acquittée. |
| token / prompt (LLM)               | token / prompt                                                                                     |
| meetup, Tech Talk                  | keep in English                                                                                    |
| showcase (tag label)               | galerie                                                                                            |

**Docs house style**

- Section headings:
  - Événements, Événements d'instance
  - Méthodes, Méthodes d'instance, Méthodes statiques
  - Propriétés, Propriétés d'instance, Propriétés statiques
  - Exemple(s), Utilisation, Notes spécifiques aux plateformes
- Patterns:
  - "Événement : 'ready'"; "Classe : X"; "Processus : …"; "Objet X"
  - "Retourne `T` - …" and "Retourne :"
  - "Émis lorsque …"; "Déclenché lorsque …"
  - "(facultatif)"; "La valeur par défaut est X."
- Inline tags: `_Expérimental_`, `_Obsolète_`.
- breaking-changes.md headings:
  - "Changements majeurs prévus de l'API (X.0)"
  - "Supprimé : X", "Déprécié : X", "Comportement modifié : X", "API modifiée : X"
- Abbreviations and notes: "Remarque :"; "par ex."; "c.-à-d.".
- Default menu names in prose: Fichier, Édition, Affichage, Fenêtre, Aide. Keep them in English when quoting code.

**Blog house style**

- "Electron X est disponible !"
- "Changements de la Stack"; "Nouvelles fonctionnalités et améliorations"; "Et maintenant ?"; "[Nouveau en 152](...)"
- "Ajout de X."; "Correction de X."
- "Obsolète : X". Blog posts use this, while docs breaking-changes.md uses "Déprécié : X".

**Typography and register**

- Use "vous" and imperatives ("Exécutez", "Ajoutez").
- Put a space before `: ; ! ?` and inside « guillemets ».
- Use the straight apostrophe `'` everywhere except inside the quoted values in `tags.yml`.

### Japanese (ja)

Evidence: 4,752 approved ja strings across 26 files (UI, API pages, tutorials, glossary, breaking-changes, release posts, `tags.yml`). Headings that Crowdin dedupes out of those files (Events, Methods, "Process:", Stack Changes…) were counted in the published ja docs and blog. Entries marked `(model decision: …)` are places where approved usage was split, thin or wrong, so the choice follows Japanese technical-writing conventions (JTF, Microsoft ja style guide, MDN/Node.js ja).

**Terminology**

| English                                | Japanese                                                                                                                                                                                                                                                                    |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| main process                           | メインプロセス                                                                                                                                                                                                                                                              |
| renderer process / renderer            | レンダラープロセス / レンダラー (never レンダラ)                                                                                                                                                                                                                            |
| preload script                         | プリロードスクリプト (never プレロード)                                                                                                                                                                                                                                     |
| utility process                        | ユーティリティプロセス (`utilityProcess` stays as code)                                                                                                                                                                                                                     |
| context isolation                      | コンテキストの分離; "context-isolated" = コンテキストが分離された. Not コンテキストイソレーション or コンテキスト隔離.                                                                                                                                                      |
| sandbox / sandboxed                    | サンドボックス / サンドボックス化された                                                                                                                                                                                                                                     |
| code signing / notarization            | コード署名 / 公証                                                                                                                                                                                                                                                           |
| native module / native addon           | ネイティブモジュール / ネイティブアドオン                                                                                                                                                                                                                                   |
| wrapper / to wrap                      | ラッパー / ラップする                                                                                                                                                                                                                                                       |
| callback (prose)                       | コールバック (`callback` stays when it's a parameter name)                                                                                                                                                                                                                  |
| thread / thread-safe                   | スレッド / スレッドセーフ (model decision: no approved evidence; matches published ja docs and MDN)                                                                                                                                                                         |
| process / child process                | プロセス / 子プロセス                                                                                                                                                                                                                                                       |
| garbage collection / garbage-collected | ガベージコレクション / ガベージコレクトされる (model decision: no approved evidence; published ja docs use these)                                                                                                                                                           |
| support (verb)                         | サポートする; "added support for X" = X のサポートを追加しました. Use 対応 only for "compatible with".                                                                                                                                                                      |
| breaking change(s)                     | 破壊的変更                                                                                                                                                                                                                                                                  |
| deprecated / to deprecate              | 非推奨 / 非推奨になる (`_非推奨_`, heading "非推奨: X"). Never 廃止 (that means "removed").                                                                                                                                                                                 |
| feature                                | 機能                                                                                                                                                                                                                                                                        |
| release (noun / verb)                  | リリース / リリースする                                                                                                                                                                                                                                                     |
| stable / beta / alpha / nightly        | 安定版 / ベータ版 / アルファ版 / ナイトリー版 (model decision: nightly is split between ナイトリー and "nightly" in published docs; ナイトリー版 matches the other channel names)                                                                                           |
| major version                          | メジャーバージョン                                                                                                                                                                                                                                                          |
| end-of-life / end of support           | サポート終了                                                                                                                                                                                                                                                                |
| frameless window                       | フレームレスウインドウ                                                                                                                                                                                                                                                      |
| window                                 | ウインドウ (315 of 399 approved uses); don't write ウィンドウ in new strings                                                                                                                                                                                                |
| taskbar / system tray                  | タスクバー / システムトレイ; Windows-only context: 通知領域. `Tray` stays. (model decision: approved evidence is thin; システムトレイ for cross-platform text, 通知領域 as Microsoft's Windows term)                                                                        |
| Dock (macOS)                           | Dock (macOS's own Japanese UI name)                                                                                                                                                                                                                                         |
| clipboard                              | クリップボード                                                                                                                                                                                                                                                              |
| crash reporter                         | クラッシュレポーター (`crashReporter` stays as code)                                                                                                                                                                                                                        |
| CLI switch / Chromium or V8 flag       | コマンドラインスイッチ (or スイッチ) / フラグ                                                                                                                                                                                                                               |
| bug / GitHub issue                     | バグ / Issue (capitalised, as in GitHub's ja UI: "Issue を作成", "Issue トラッカー"). A non-GitHub "issue" (a problem) is 問題.                                                                                                                                             |
| pull request                           | プルリクエスト; keep "PR" if the English says PR.                                                                                                                                                                                                                           |
| maintainer / contributor               | メンテナー / コントリビューター                                                                                                                                                                                                                                             |
| upstream                               | 上流 ("上流の開発", "上流の Chromium")                                                                                                                                                                                                                                      |
| userland                               | ユーザーランド (`electron-userland` stays as a name)                                                                                                                                                                                                                        |
| app / application                      | アプリ / アプリケーション: follow the English word                                                                                                                                                                                                                          |
| desktop app / cross-platform           | デスクトップアプリ / クロスプラットフォーム                                                                                                                                                                                                                                 |
| web contents / web page                | ウェブコンテンツ / ウェブページ (ウェブ, not Web, in prose; `webContents` stays as code)                                                                                                                                                                                    |
| Promise (prose)                        | Promise (Latin, not プロミス). "resolves with X" = X で解決されます / "a Promise that resolves with X" = X で解決される Promise; "rejects" = 拒否されます. (model decision: approved strings split between 解決 and 実行; 実行 is wrong, and 解決/拒否 is MDN ja's wording) |
| default / by default                   | デフォルト / デフォルトで; in "Defaults to X" use 省略値 (see Docs house style)                                                                                                                                                                                             |
| extension (Chrome)                     | 拡張機能                                                                                                                                                                                                                                                                    |
| DevTools                               | DevTools, including "Chrome DevTools Protocol". Never デベロッパーツール.                                                                                                                                                                                                   |
| token / prompt (LLM)                   | トークン / プロンプト                                                                                                                                                                                                                                                       |
| meetup, Tech Talk                      | keep in English                                                                                                                                                                                                                                                             |
| showcase (tag label)                   | 事例紹介                                                                                                                                                                                                                                                                    |

**Docs house style**

- Section headings:
  - イベント, インスタンスイベント
  - メソッド, インスタンスメソッド, 静的メソッド
  - プロパティ, インスタンスプロパティ, 静的プロパティ
  - サンプル (for both Example and Examples), 使い方 (Usage), プラットフォームに関する注意事項 (Platform Notices), 概要 (Overview)
- Patterns:
  - "イベント: 'ready'": a half-width colon and one space, with platform tags left as they are ("イベント: 'open-file' _macOS_"). Translate "Event:" in every heading, including `_Experimental_` ones. Some published pages leave it in English, which is wrong.
  - "クラス: X" ("クラス: BrowserWindow extends `BaseWindow`")
  - "プロセス: [メイン](../glossary.md#main-process), [レンダラー](../glossary.md#renderer-process), [ユーティリティ](../glossary.md#utility-process)". Separate the links with a half-width ", ".
  - "This class is not exported from the `'electron'` module…" = "_このクラスは `'electron'` モジュールからエクスポートされません。Electron API では、他のメソッドの戻り値としてのみ利用できます。_"
  - "X Object" as a structure page title = "X オブジェクト". In a parameter line, `Object` is a type and stays: "`details` Object".
  - "Returns `T` - …" = "戻り値 `T` - …". Write the description as a noun phrase ending in 。 ("戻り値 `boolean` - ウインドウが表示されているかどうか。"). Never leave "Returns" in English.
  - "Returns:" (the event-arguments list) = "戻り値:". This is literally "return value", but it is used everywhere (198 published headings), so keep it for consistency.
  - "Emitted when …" = "…ときに発生します。" (67 of 98). Don't use 発行されます or 生成されます. "Emitted once when …" = "…ときに一度だけ発生します。"
  - "Fired when …" (webview-tag) = "…ときに発生します。", the same as "Emitted when".
  - "(optional)" = "(任意)", with half-width parentheses and a space before it: "`path` string (任意)". Never leave "(optional)" in English.
  - "Defaults to X." = "省略値は X です。" (18 of 20 approved). Use this when a parameter description ends in a noun phrase too.
- Inline tags: `_実験的_`, `_非推奨_` (the `<em>` forms in Crowdin are `<em>実験的</em>` and `<em>非推奨</em>`). Follow Part 2 and keep `_Readonly_` and the platform tags in English. Approved strings that translate them as 読み出し専用 are legacy, so don't copy them.
- breaking-changes.md headings:
  - "破壊的な API の変更 (X.0)"; "Planned Breaking API Changes (X.0)" = "破壊的な API の変更予定 (X.0)" (model decision: no evidence; adds 予定 for "planned")
  - "削除: X", "非推奨: X", "動作変更: X", "API 変更: X", "省略値変更: X". Use a half-width colon and one space. Never use 非推奨化: or "削除した X".
  - "Types of Breaking Changes" = "破壊的変更の種別"
- Notes and abbreviations:
  - "**Note:**" = "**注:**" (model decision: approved strings mix 注意, 注: and 注釈; 注: is the published docs' majority, and 注意 is closer to "caution")
  - "Note that …" = "…ことに注意してください。"
  - The UI admonition label "Note" is 注釈 (code.json). Keep `[!NOTE]` and the other alert markers unchanged.
  - "e.g." in parentheses = "(例: X)"; at the start of a sentence = "例えば、"; "such as A or B" = "A や B など"
  - "i.e." = "つまり" ("(つまり X)") (model decision: approved strings split between すなわち and つまり, and some wrongly use 例えば; つまり is the plainer form)
  - "See also:" = "関連項目:"; "see X for details" = "詳細は X をご参照ください。"
- Default menu names in prose: ファイル, 編集, 表示, ウインドウ, ヘルプ. Keep them in English inside code. Never translate a UI label that is inside `<code>`, even when it names a macOS or Windows setting.

**Blog house style**

- "Electron X.0.0 がリリースされました!"
- "Electron チームは、Electron X.0.0 のリリース発表にワクワクしています!" is the established opening line, used in every post.
- Headings:
  - "スタックの変更" (model decision: the published 累積的変更 means "cumulative changes", which is a mistranslation of the Chromium/Node/V8 "stack")
  - "新機能と改善点"; "新機能"; "注目すべき変更"; "破壊的変更"; "次回予告" (What's Next); "X.x.y サポートの終了"
- Stack links: "[Chrome 142 の新機能](...)" for "[New in 142](...)"; "[v22.20.0 のお知らせ](...)"
- List items:
  - "Added X." = "X を追加しました。"
  - "Fixed X." = "X を修正しました。"
  - "Removed X." = "X を削除しました。"
  - "Improved X." = "X を改善しました。"
  - "Added support for X." = "X のサポートを追加しました。"
- Breaking-change headings in posts use the same forms as breaking-changes.md: "削除: X", "非推奨: X", "動作変更: X".
- Timeline rows: "E41 (Feb'26)" = "E41 (2026 年 2 月)".
- `tags.yml`: keep the wrapping ASCII single quotes ('…'). Never replace them with 「」.

**Website UI**

- Use short verb-stem or noun labels: 閉じる, 検索, コピー, 再試行, サイドバーを開く. Don't use katakana calques like クローズ, and don't write full sentences ending in ください on buttons.

**Typography and register**

- Register:
  - Prose uses です/ます (95% of approved sentences).
  - Headings, sidebar labels, table cells, list fragments and checklist items use plain form or noun phrases with no 。 ("現行バージョンの Electron を使う", "TypeScript との連携").
  - Parameter and Returns descriptions are noun phrases ending in 。 ("プロセスの種別。", "…かどうか。").
  - In code comments, short notes use noun or plain form; full sentences use です/ます.
- Address: drop "you" (it is omitted in 90% of approved strings) and never write あなた in docs. In blog posts, use 私たち for "we" only where needed. Instructions use "…してください", recommendations use "…を推奨します", and "must" is "…する必要があります" or "…しなければなりません".
- Punctuation:
  - Use full-width 、 and 。 in Japanese text, and put no space after them. Never use ，．.
  - Parentheses, colons, ! and ? are half-width (approved: 1,488 `(` vs 5 `（`, 338 `:` vs 5 `：`). Put a space before `(` when it follows Japanese text ("(任意)", "(例: X)").
  - When an English sentence ends with ":" before a list or code block, end the Japanese with 。 ("以下の例を示します。"). Colons stay only in label-style headings like "イベント:" or "削除:".
- Spacing: put one half-width space between Japanese text and Latin words, numbers or inline code on both sides ("`app` オブジェクトでは", "Electron 39 では", "2024 年 8 月"). No space next to 、。「」 or ( ) brackets. No space inside code spans.
- Katakana long vowel: follow the Mozilla Japan rule that MDN ja uses (the same as Microsoft's), with no exceptions:
  - Words ending in -er, -or, -ar, -cy, -ry, -gy, -xy **add** ー: ブラウザー, ハンドラー, パラメーター, ヘッダー, フォルダー, エディター, マネージャー, プロバイダー, リゾルバー, メンテナー, コンピューター, プロセッサー, ドライバー, プリンター, ユーザー, サーバー, レンダラー, ラッパー, リスナー, コンテナー, インストーラー, メモリー, ディレクトリー, ライブラリー, エントリー, カテゴリー, クエリー, バイナリー, リポジトリー, レジストリー, プロキシー, ポリシー.
  - Words ending in -ear, -eer, -re, -ty, -dy **don't**: エンジニア, ソフトウェア, ハードウェア, プロパティ, セキュリティ, ユーティリティ, アクセシビリティ, ボディ.
  - Approved strings mix both spellings (e.g. ユーザー 93 / ユーザ 56). Write the MDN form in new strings; existing ones are fixed in a later pass, not one by one.
- Quotes:
  - Quoted UI labels and quoted terms take 「」: コンテキストメニューの「検索」, 「実験的」機能.
  - Don't use ASCII "…" around Japanese words.
  - Code, string literals and console output stay in code spans unchanged.
- Numbers and units:
  - Use half-width digits.
  - Put a space between a number and a Japanese counter: 2 倍, 1 件, 3 つ, 2024 年.
  - Latin units attach directly: 40px, 500ms, 20%.
  - Ellipsis: keep "..." as in the English.

**Pitfalls** (seen in approved strings; don't copy them)

- Translating or changing text inside code spans: `<code>Secure Keyboard Entry</code>` became `<code>キーボード入力のセキュリティを保護</code>` (7574931), `<code>preload</code>` became `<code>プレロード</code>` (7598326), `Referer` became `Referrer` (7572587), and a space was added inside `<code> webSecurity</code>` (7320604).
- Editing code blocks, which must be byte-identical apart from comments: a `;` was added (7613439).
- Localising URLs: MDN `en-US` was changed to `ja` (7603017). Keep every URL exactly.
- Promise and event verbs: "resolves" became 実行されます (7603933), and "emitted" became 生成されます or 発行されます (7603403). Use 解決されます and 発生します.
- Leaving English behind or mixing it in: "Returns" (7603791), "(optional)" (7573849), "renderer processが" (7604405).
- Translating names that must stay: "Chrome DevTools Protocol" became デベロッパー ツールプロトコル (7571425), and "DevTools 124" became デベロッパーツール 124 (7591990). `_Readonly_` became 読み出し専用 (7602627).
- Full-width colon or a non-standard label in headings: "非推奨：" (7612037), "動作変更：" (7612043), "非推奨化:" (7611801).
- Wrong meaning:
  - "i.e." became 例えば (7033913).
  - "wrap paths in quotes" became "use template strings" (7574767).
  - The link text "main process" became レンダラープロセス (7042973).
- `tags.yml` quotes replaced by 「」 (7612263), which breaks the YAML convention in Part 2.
- No space between code and Japanese: "`app.isHardwareAccelerationEnabled()`を追加しました" (7612001).

**Cross-page decisions (ja)** (settled during the ja translation run; reviewers apply these)

- discoverable credential → 検出可能な認証情報; relying party → リライングパーティ; authenticator → 認証器.
- Links and inline tags next to Japanese text get a half-width space on both sides, except next to 、。「」 ("詳細は [クラッシュレポート](…) をご参照ください"), as Mozilla Japan requires and 96% of existing ja strings do (1,667 vs 72). A line break next to link or tag markup is fine for the same reason; a break or space between two plain Japanese characters is not.
- your app (as opposed to an app shim) → アプリ本体; app shim → アプリシム.
- opener (window.open) → 開き元; embedder (webview) → 埋め込みページ.

### Simplified Chinese (zh-CN)

Evidence base: 1,979 approved zh-CN strings across 26 files (UI, API pages, tutorials, glossary, breaking-changes, release posts). Entries marked `(model decision: …)` are not settled by approved usage (thin, split or wrong) and follow Simplified Chinese technical-writing conventions (中文文案排版指北, Microsoft zh-CN style guide, MDN / Node.js / Vue Chinese docs).

Use Simplified characters and mainland (zh-CN) vocabulary only. Taiwan/Hong Kong terms are errors even when written in Simplified characters (see "Typography and register").

**Terminology**

| English                                                      | Simplified Chinese                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| main process                                                 | 主进程. Never 主线程 (that means "main thread").                                                                                                                                                                                                                    |
| renderer process / renderer                                  | 渲染进程 / 渲染器 ("in the renderer" → 在渲染器中). Not 渲染器进程. (model decision: approved usage splits 31 渲染器进程 / 27 渲染进程. 渲染进程 is the established Chromium/Electron Chinese term, used in API pages, security and context-isolation.)             |
| preload script                                               | 预加载脚本                                                                                                                                                                                                                                                          |
| utility process                                              | 实用进程 (`utilityProcess` stays as code). Not 工具进程, 实用程序进程 or English "utility process".                                                                                                                                                                 |
| process (in general)                                         | 进程. Never 流程 or 过程 for an OS process. "Processes in Electron" → Electron 中的进程.                                                                                                                                                                            |
| context isolation                                            | 上下文隔离                                                                                                                                                                                                                                                          |
| sandbox / sandboxed / sandboxing                             | 沙盒 / 沙盒化的 / 沙盒化 ("process sandboxing" → 进程沙盒化). Not 沙箱.                                                                                                                                                                                             |
| code signing / notarization                                  | 代码签名 / 公证                                                                                                                                                                                                                                                     |
| native module / native addon                                 | 原生模块 / 原生插件 (model decision: only 2 approved hits. 原生 matches approved "native" usage, 19 of 27, and 插件 is Node.js Chinese docs' term for addons.) Not 本机模块 or 本地模块.                                                                            |
| native (adjective, OS-level)                                 | 原生 (原生菜单, 原生主题). Not 本机 or 本地.                                                                                                                                                                                                                        |
| wrapper / to wrap                                            | 封装 / 封装 (noun: 封装层 when needed). "wrap paths in quotes" → 用引号包裹路径. (model decision: approved 封装 1, 包装 2, 包装器 1. 封装 is the usual programming term.)                                                                                           |
| callback (prose)                                             | 回调函数 (回调 in compounds: 回调参数). `callback` stays when it's a parameter name.                                                                                                                                                                                |
| listener / handler                                           | 监听器 / 处理函数 (model decision: approved usage is scattered across 处理函数/处理程序/处理器/handler, and listener/监听器/侦听器. Pick one each. 侦听器 is the Taiwan/Microsoft-legacy form.)                                                                     |
| thread / thread-safe                                         | 线程 / 线程安全 (model decision: no approved evidence, standard term)                                                                                                                                                                                               |
| child process                                                | 子进程                                                                                                                                                                                                                                                              |
| garbage collection                                           | 垃圾回收 ("被垃圾回收") (model decision: no approved evidence. V8 and JS Chinese docs use this, not 垃圾收集.)                                                                                                                                                      |
| support (verb/noun)                                          | 支持 / 支持. Never 支援 (Taiwan usage). "X is no longer supported" → 不再支持 X.                                                                                                                                                                                    |
| breaking change(s)                                           | 重大更改 (not 破坏性变更, 突破性变化, 重大变更)                                                                                                                                                                                                                     |
| deprecated / deprecation                                     | 已弃用 / 弃用 ("deprecation warning" → 弃用警告). Not 废弃, 过时 or 不推荐.                                                                                                                                                                                         |
| experimental                                                 | 实验性 (实验性功能, 实验性 API)                                                                                                                                                                                                                                     |
| feature                                                      | 功能. Use 特性 only for web-platform or Chromium/Blink feature switches (`enableBlinkFeatures`, "Custom Web Features" → 自定义 Web 特性).                                                                                                                           |
| release (noun) / to release                                  | 版本 / 发布 ("release notes" → 发布说明 (model decision: no consistent approved form. Approved has 更新日志 once.))                                                                                                                                                 |
| stable / beta / alpha / nightly                              | 稳定版 / beta / alpha / nightly. Keep the channel names in Latin, because 测试版 can't tell alpha and beta apart (model decision).                                                                                                                                  |
| end-of-life / end of support                                 | 生命周期结束 / 终止支持 ("End of Support for 29.x.y" → 终止对 29.x.y 的支持)                                                                                                                                                                                        |
| frameless window                                             | 无边框窗口 (model decision: no approved evidence, standard Electron Chinese term)                                                                                                                                                                                   |
| taskbar / system tray                                        | 任务栏 / 系统托盘 (`Tray` stays)                                                                                                                                                                                                                                    |
| dock (macOS)                                                 | Dock                                                                                                                                                                                                                                                                |
| clipboard                                                    | 剪贴板 (not 剪切板)                                                                                                                                                                                                                                                 |
| crash reporter                                               | 崩溃报告器 (`crashReporter` stays) (model decision: no approved evidence)                                                                                                                                                                                           |
| CLI switch / Chromium or V8 flag                             | 命令行开关 / 标志 ("Chromium flag" → Chromium 标志). Not 参数.                                                                                                                                                                                                      |
| GitHub issue                                                 | issue ("提交 issue"). Generic "security issue" → 安全问题. (model decision: approved evidence is only generic "issue" → 问题. Chinese developer docs keep "issue" for the GitHub object.)                                                                           |
| issue tracker                                                | issue 跟踪器 (model decision)                                                                                                                                                                                                                                       |
| pull request                                                 | pull request (PR) (model decision: no approved evidence. Keeping it in English is the norm in Chinese open-source docs, and 拉取请求 is a calque.)                                                                                                                  |
| maintainer / contributor                                     | 维护者 / 贡献者 (贡献者: model decision, no approved evidence)                                                                                                                                                                                                      |
| upstream                                                     | 上游                                                                                                                                                                                                                                                                |
| userland                                                     | userland (keep in English)                                                                                                                                                                                                                                          |
| app / application / desktop app                              | 应用 / 应用 (应用程序 only where 应用 alone reads oddly) / 桌面应用. (Approved prose: 应用 95, 应用程序 35.)                                                                                                                                                        |
| cross-platform                                               | 跨平台                                                                                                                                                                                                                                                              |
| web contents (prose)                                         | web contents (keep in English, lowercase. `webContents` / `WebContents` stay as code). Generic "page contents" → 网页内容.                                                                                                                                          |
| web page                                                     | 网页 (not web 页面)                                                                                                                                                                                                                                                 |
| frame                                                        | frame (keep in English when it means a web frame. "main frame" → main frame). Never 框架 (that means "framework").                                                                                                                                                  |
| session                                                      | 会话 in prose, `session` / `Session` as code                                                                                                                                                                                                                        |
| Promise (prose)                                              | Promise (keep in English, as in approved strings). States follow MDN zh-CN: 待定 (pending), 已兑现 (fulfilled), 已拒绝 (rejected), 已敲定 (settled). "resolves with X" → 解析为 X. "rejects" → 拒绝. (model decision: approved strings mix resolve/完成/解析/解决.) |
| token / prompt (LLM)                                         | token / 提示词 (model decision: no approved evidence. "token" is kept in Chinese AI docs, and 提示词 is the established term. An auth token → 令牌.)                                                                                                                |
| inter-process communication                                  | 进程间通信 (IPC)                                                                                                                                                                                                                                                    |
| DevTools / webview                                           | DevTools / webview (keep)                                                                                                                                                                                                                                           |
| packaging / distribution                                     | 打包 / 分发                                                                                                                                                                                                                                                         |
| repository                                                   | 仓库 (not 存储库, a Microsoft-ism) (model decision: approved 2 / 2 split)                                                                                                                                                                                           |
| meetup, Tech Talk                                            | keep in English                                                                                                                                                                                                                                                     |
| showcase (tag label)                                         | 案例展示                                                                                                                                                                                                                                                            |
| Google Summer of Code and other program, event or talk names | keep in English (Part 1 rule 5)                                                                                                                                                                                                                                     |

Instance, property, method, option, parameter and argument, event, module and structure are 实例, 属性, 方法, 选项, 参数, 事件, 模块 and 结构. API type names (`string`, `Integer`, `Object`, `Function`) stay in English even when they aren't in backticks (`<code>params</code> Object`).

**Docs house style**

- Section headings:
  - 事件, 实例事件
  - 方法, 实例方法, 静态方法
  - 属性, 实例属性, 静态属性
  - 示例, 用法, 平台相关的提示 (示例 and 用法: model decision. Approved 示例/例子 is 6/6, and 示例 is the heading norm.)
- Patterns (API metadata lines use a **half-width colon plus a space**, matching the approved majority of "事件: " (50 vs 6). Only these labels get it: all other prose uses the full-width `：`):
  - "Event: 'ready'" → `事件: 'ready'`. (model decision: 58 approved strings leave the heading in English and 57 translate it. Translate, so it's consistent with 类 and the other languages.)
  - "Class: BrowserWindow" → `类: BrowserWindow`
  - "Process: [Main](…), [Renderer](…)" → `进程: [主进程](…), [渲染进程](…)` ("Utility" → 实用进程) (model decision: no approved evidence)
  - "Rectangle Object" (structure page title) → `Rectangle 对象` (model decision: no approved evidence)
  - "Returns `T` - …" → ``返回 `T` - …``. Keep the `-` separator exactly.
  - "Returns:" (event argument list) → `返回:` (model decision: no approved evidence. Uses the same half-width colon as the other metadata labels.)
  - "Emitted when …" → `当 … 时触发。`. "Emitted after …" → `在 … 之后触发。`
  - "Fired when …" / "This event fires when …" → `当 … 时触发。` (model decision: same verb as "Emitted". 触发 is the approved majority, 17 of 21.)
  - "(optional)" → `(可选)`: half-width parentheses with one space before, as in the approved majority (61 of 68).
  - "Defaults to X." → `默认为 X。` (approved 默认为 7, 默认值为 4)
- Inline tags: `_Experimental_` → `_实验性_`, `_Deprecated_` → `_已弃用_` (model decision: only 1 unapproved hit, which used 已废弃). `_Readonly_` and the platform tags stay in English (Part 2).
- breaking-changes.md headings (full-width colon, no space after it, as in the approved majority):
  - "Planned Breaking API Changes (X.0)" → `计划中的 API 重大更改 (X.0)` (model decision: no approved evidence)
  - "Removed: X" → `已移除：X`. Not 移除, 已删除 or 已废弃.
  - "Deprecated: X" → `已弃用：X`
  - "Behavior Changed: X" → `行为变更：X`
  - "API Changed: X" → `API 变更：X`
  - "Default Changed: X" → `默认值变更：X`
  - 已移除 follows the approved majority (24 vs 10 for 移除).
  - 已弃用 follows the deprecated rule above: approved headings split 弃用/已弃用 19 vs 废弃/已废弃 15.
  - (model decision for 变更: approved headings split 行为改变/行为变更/行为变化 (6/4/3), API 更改/变化 (10/3) and 默认更改 (5). Use one noun, 变更, across the set.)
- Abbreviations and notes:
  - "Note:" → `注意：`, and `**Note:**` → `**注意：**`
  - "e.g." → `例如`. "i.e." → `即`. Never leave "e.g." or "i.e." in Latin.
- Admonition titles (when translated): Note 注意, Tip 提示, Info 信息, Warning 警告, Caution 注意, Danger 危险. The `:::`/`[!…]` markers stay as they are.
- Default menu names in prose: 文件, 编辑, 视图, 窗口, 帮助 (model decision: standard zh-CN OS menus). Keep them in English when quoting code or `role` values.
- Glossary headwords: translate (`main process` → 主进程). Keep the headword in English only for terms the table keeps (ASAR, IPC, userland, webview…). Translate link text in "See also" lines too.
- **Line breaks:** Part 2 still applies, so keep the same number of `\n` and the same indentation. A soft line break between two Chinese characters renders as a stray space, so put each break at a boundary where a space is harmless: next to Latin text, a number or code, or just after full-width punctuation. Never put one between two Chinese characters. (model decision: 459 of 578 approved multi-line docs strings dropped the breaks entirely. Don't copy that.)

**Blog house style**

- "Electron X.0.0 has been released!" → `Electron X.0.0 已发布！`
- "The Electron team is excited to announce the release of Electron X.0.0!" → `Electron 团队很高兴地宣布 Electron X.0.0 正式发布！` (model decision: approved `很高兴发布了` is ungrammatical, and many copies put a space before `！`)
- "It includes upgrades to Chromium A, V8 B, and Node.js C." → `它包括对 Chromium A、V8 B 和 Node.js C 的升级。`
- "Electron X upgrades Chromium from A to B, Node from C to D, and V8 from E to F." → `Electron X 将 Chromium 从 A 升级到 B，Node 从 C 升级到 D，V8 从 E 升级到 F。`
- Headings (model decision for all four: these headings weren't in the approved sample):
  - "Stack Changes" → `技术栈变更`
  - "New Features and Improvements" → `新功能和改进`
  - "Breaking Changes" → `重大更改`
  - "What's Next" → `接下来` (published, approved in 43 posts)
- "[New in 134](…)" → `[134 新功能](…)`. "[Node 22.14.0 blog post](…)" → `[Node 22.14.0 博客文章](…)`
- Change items:
  - "Added X." → `添加了 X。` (approved 11 of 20)
  - "Fixed X." → `修复了 X。`
  - "Removed X." → `移除了 X。`
  - "Improved X." → `改进了 X。`
  - "Updated X." → `更新了 X。`
  - "Extended X." → `扩展了 X。`
  - "Enabled X." → `启用了 X。`
- Section headings in posts follow breaking-changes.md: `已移除：X`, `已弃用：X`, `行为变更：X`. Blog and docs use the same words.
- "End of Support for X.x.y" → `终止对 X.x.y 的支持`. "Electron X.x.y has reached end-of-support as per the project's [support policy](…)." → `根据项目的[支持政策](…)，Electron X.x.y 已终止支持。` (model decision: approved `已经达到了支持的终点` is a calque.)
- Timeline cells: "E35 (Apr'25)" → `E35 (2025 年 4 月)`. Keep the version label exactly. (model decision: approved strings use `25 年 4 月`, but formal Chinese writes out the four-digit year.)
- `<sup>(Also in [v34.1.0](…))</sup>` → `<sup>（也已包含在 [v34.1.0](…) 中）</sup>`
- `tags.yml`: keep the `'…'` YAML quotes. Inside them, quote with `“”` (no apostrophes needed).

**Website UI**

- Plural strings (`One post|{count} posts`): Chinese has a single plural form, and Docusaurus always uses the **first** form for zh-CN. Write one form with no `|`: `{count} 篇博文`.
- Fixed labels:
  - blog post: 博文
  - Newer / Older post: 较新的博文 / 较旧的博文 (model decision: approved 较新的帖子 uses a forum word, and other UI strings use 博文)
  - tags: 标签, never 标记 (model decision: approved UI splits 标签 / 标记. 标签 is the standard blog-tag term.)
  - dark / light mode: 深色模式 / 浅色模式 (model decision: Microsoft/Apple zh-CN. Approved strings mix 黑暗/明亮/暗黑.)
  - "Enter key": Enter 键. "Escape key": Esc 键. Arrow up / down: 上箭头 / 下箭头.
  - Previous / Next (doc pagination): 上一页 / 下一页 (model decision: approved 上一个 / 下一个 reads as "previous item")
- Sidebar categories translate fully: "Main Process Modules" → 主进程模块, "Renderer Process Modules" → 渲染进程模块, "Testing And Debugging" → 测试和调试.

**Typography and register**

- Register: use 你 for the reader in every content type, including UI, as MDN zh-CN requires (MDN, Vue, React and Node.js Chinese docs all use 你). Approved strings mostly use 您 (121 vs 61); write 你 in new strings, and existing ones are fixed in a later pass. Drop the pronoun where natural Chinese doesn't need it. Instructions use plain imperatives ("运行…", "添加…") or 请 + verb.
- Punctuation in Chinese sentences is full-width: `，。：；！？、` and `“”`. Never use a half-width `, . : ! ?` straight after a Chinese character (`此外, 在 macOS 上,` is wrong).
  - Exceptions: the API metadata labels above (`事件:`, `类:`, `进程:`, `返回:`), `(可选)`, the `-` separator in parameter lines, and anything inside code, URLs or Markdown syntax.
- Markdown and link syntax always stays half-width: `[text](url)` must never become `[text]（url）`.
- Enumerations: use `、` between items in a Chinese sentence, including between code spans (`` `a`、`b` 和 `c` ``). (model decision: approved strings mostly copy ", " between code spans, which breaks the full-width rule.)
- Parentheses:
  - full-width `（）` when the contents contain Chinese
  - half-width `()` with a space outside when the contents are only Latin text, numbers or code (`远程代码执行 (RCE) 攻击`)
  - (model decision: approved usage is mixed, with 97 half-width cases around Chinese text)
- Spacing (approved majority, 833 vs 252 for Latin, 390 vs 73 for code):
  - Put one half-width space between Chinese and Latin words, numbers or inline code / `<code>`: `在 macOS 上`, `版本 32`, `调用 <code>app.quit()</code> 后`.
  - No space between full-width punctuation and anything next to it (`Electron 32.0.0！`, `属性，`).
  - Never add spaces inside `<code>…</code>` or backticks.
  - Keep product names intact: Node.js, not `Node. js`.
- Quotation marks: `“”` (nested `‘’`). Not `「」` and not straight `"` in Chinese prose. Code, attribute values and `'event-name'` keep their original quotes.
- Ellipsis: `……` in prose. UI strings mirror the English `...`.
- Simplified only:
  - Watch for Traditional characters (來, 說, 這, 為, 與, 們, 時, 會, 體, 開, 發, 過, 還, 點, 裝, 檔, 視, 預, 設).
  - Watch for Taiwan vocabulary: 支援→支持, 視窗→窗口, 程式→程序, 檔案→文件, 預設→默认, 物件→对象, 函式→函数, 資訊→信息, 網路→网络, 執行緒→线程, 記憶體→内存, 伺服器→服务器, 介面→接口/界面, 回呼→回调, 建立 (create)→创建, 作业系统→操作系统.
  - Watch for variant forms: 显着→显著, 剪切板→剪贴板, 封裝→封装.

**Pitfalls in approved strings (don't copy them)**

- Spaces or edits inside code spans, which break the byte-identical rule. 22 approved strings pad `<code> webSecurity </code>` (7025645). Others translate the code (`<code>级别</code>` 7553039, `<code> 屏幕保护程序 </code>` 7553043), change identifiers (`did-fail-load`→`did-finish-load` 7571469, `ipcMain`→`ipcRenderer` 7455936), drop code tags (7037875) or add backticks (7594356).
- Altered version numbers: `` Node. js `20.16.2` `` for `` Node `20.16.0` `` (7594336), `` `026.0.6478.36` `` (7594384), `` `122.. 0.661.39` `` (7592708). Timeline labels also get renumbered: "E32 (Aug'24)" → `E26（24 年 8月）` (7592078).
- Spaces next to full-width punctuation: about 78 strings, e.g. `事件： 'page-title-updated'` (7030945), `<code>none</code>， <code>normal</code>` (7553283), `Electron 30.0.0 ！` (7591956).
- Half-width punctuation in Chinese sentences: `此外, 在 macOS 上, …` (7033911). A full-width parenthesis inside Markdown link syntax breaks the link: `[#24427]（https://…）` (7265534).
- Line breaks dropped from docs strings (459 of 578 multi-line approved strings, e.g. 7025581). Follow the line-break rule above.
- Wrong technical terms: main process → 主线程 (7037933), Processes → 流程 (7551965), "Enter key" → 输入密钥 (7552065), "Advanced Reference" → 高级分发说明 (7551971).
- Traditional or Taiwan forms and reversed meaning: "no longer supported by Chromium" → `不再支援 Chromium` (7576665), `來說` (7472618), `显着` (7545503).
- Untranslated or over-translated names: `Main Process 模块` (7025437), "Google Summer of Code" → `Google Summer 代码` (7594352).
- Docusaurus plural strings with `|`: `已标记一个文档 |{count} 个文档已标记` (7025325) and `1 个项目|{count} 个项目` (7600510) always show the first form.
- **Published "Stack Changes" heading**: 架构（Stack）更新 (35 posts) reads as "architecture update"; use 技术栈变更. Breaking-changes labels are published as 移除/弃用/行为改变 with mixed colons; use the forms above.

### Spanish (es-ES)

Evidence: 1,058 approved strings from 26 representative files. Approved usage was thin or inconsistent for many concepts, and a lot of approved strings contain serious errors (see **Pitfalls**). Entries marked _(model decision: …)_ follow RAE/Fundéu, the Microsoft Spanish localization style guide and MDN's Spanish docs, not the majority of approved strings. Where this section and an existing approved string disagree, this section wins.

**Terminology**

| English                                 | Spanish                                                                                                                                                                                                                    |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| main process                            | proceso principal                                                                                                                                                                                                          |
| renderer process                        | proceso de renderizado. "the renderer" on its own: "el proceso de renderizado", or "el renderizador" when it has to be short. Never "proceso renderer", "render process" or "proceso de representación".                   |
| preload script                          | script de precarga (masc.)                                                                                                                                                                                                 |
| utility process                         | proceso de utilidad _(model decision: no approved data; 3 of 4 unapproved strings use it, and it matches Chromium's Spanish UI, "Servicio de utilidad")_                                                                   |
| context isolation                       | aislamiento de contexto. Not "aislamiento contextual".                                                                                                                                                                     |
| sandbox / sandboxed                     | sandbox (masc., "el sandbox") / en sandbox, aislado en sandbox                                                                                                                                                             |
| code signing / notarization             | firma de código / notarización                                                                                                                                                                                             |
| native module / native addon            | módulo nativo / complemento nativo _(model decision for addon: Microsoft term for add-on)_                                                                                                                                 |
| wrapper / to wrap                       | envoltorio / envolver _(model decision: only 1 approved string; MDN term)_                                                                                                                                                 |
| callback (prose)                        | callback (masc., "el callback"). `callback` stays as code when it's a parameter name. Not "devolución de llamada".                                                                                                         |
| thread / thread-safe                    | hilo / seguro para hilos _(model decision: no approved data; MDN term; Microsoft's "subproceso" gets confused with "proceso")_                                                                                             |
| process / child process                 | proceso / proceso hijo _(model decision: unapproved strings split 2–2 with "proceso secundario"; "hijo" matches Node's `child_process` and parent/child wording)_                                                          |
| garbage collection                      | recolección de basura; "recolector de basura" (garbage collector); "liberado por el recolector de basura" _(model decision: no data; MDN term)_                                                                            |
| support (verb)                          | admitir, ser compatible con; noun: compatibilidad ("Se añadió compatibilidad con X"). Never "soportar" or "dar soporte a". _(model decision: approved strings split; Fundéu calls "soportar" in this sense an anglicism)_  |
| breaking change(s)                      | cambio(s) incompatible(s) _(model decision: approved strings use "cambio de ruptura" (a calque), "Cambios notables" and one nonsense string; Microsoft's "cambio importante" loses the meaning that existing code breaks)_ |
| deprecated / to deprecate / deprecation | obsoleto, obsoleta / marcar como obsoleto / obsolescencia ("advertencia de obsolescencia"). Never "deprecado", "desaprobado" or "en desuso".                                                                               |
| feature                                 | característica. "funcionalidad" is fine for "functionality".                                                                                                                                                               |
| release (a version) / to release        | versión / publicar, lanzar; the act of releasing: "lanzamiento". Never "liberar" or "release".                                                                                                                             |
| stable / beta / alpha / nightly         | estable / beta / alfa / nightly _(model decision for alfa: RAE spelling; version strings such as `-alpha.1` stay as code)_                                                                                                 |
| end-of-life / end of support            | fin de vida útil / fin del soporte _(model decision: no approved data)_. Release-post heading: see Blog.                                                                                                                   |
| frameless window                        | ventana sin marco                                                                                                                                                                                                          |
| taskbar / system tray                   | barra de tareas (plural "tareas") / bandeja del sistema (`Tray` stays) _(model decision for tray: no approved data; more widely understood than Microsoft's "área de notificación")_                                       |
| clipboard                               | portapapeles (masc., invariable)                                                                                                                                                                                           |
| crash / crash report / crash reporter   | fallo, "fallar" or "dejar de funcionar" / informe de fallos / notificador de fallos (`crashReporter` when it means the module) _(model decision: approved strings use the anglicism "crashear")_                           |
| CLI switch / Chromium, V8 or Node flag  | modificador (de línea de comandos) / flag (masc., "el flag"). Never "interruptor" or "bandera". _(model decision: approved strings use "bandera" and "interruptor", literal calques; "modificador" is the Microsoft term)_ |
| bug / issue tracker                     | error / sistema de seguimiento de problemas                                                                                                                                                                                |
| GitHub issue                            | problema (masc.), "problema de GitHub" if ambiguous                                                                                                                                                                        |
| pull request                            | pull request (masc., "el pull request"), PR _(model decision: no data; GitHub's "solicitud de incorporación de cambios" is too long for prose)_                                                                            |
| upstream, userland                      | keep in English (masc.)                                                                                                                                                                                                    |
| maintainer / contributor                | mantenedor, mantenedora / colaborador, colaboradora _(model decision: no data; GitHub's Spanish terms)_                                                                                                                    |
| app / desktop app / cross-platform      | aplicación / aplicación de escritorio / multiplataforma (invariable: "aplicaciones multiplataforma"). Use "app" only in UI labels that are short of space.                                                                 |
| web contents                            | contenido web                                                                                                                                                                                                              |
| Promise (prose)                         | promesa (fem.); `Promise` only as code. resolves / rejects: "se resuelve" / "se rechaza". States: pendiente, cumplida, rechazada, resuelta (settled).                                                                      |
| token / prompt (LLM)                    | token / prompt (masc.) _(model decision: no data; established usage)_                                                                                                                                                      |
| API, plural                             | la API, las API (invariable) _(model decision: approved strings mostly write "APIs", but RAE and Microsoft both make acronyms invariable. Don't rewrite existing strings for this alone.)_                                 |
| file / computer / machine               | archivo (never "fichero") / equipo / máquina _(model decision: neutral Spanish, see Typography and register)_                                                                                                              |
| library / framework                     | biblioteca (never "librería") / framework (masc.)                                                                                                                                                                          |
| array / string (prose)                  | array (masc.) / cadena. Never "arreglo", "matriz" or "vector".                                                                                                                                                             |
| listener / handler (prose)              | listener (masc.) / controlador ("controlador de eventos") _(model decision for handler: approved strings mix "handler", "manejador" and "controlador")_                                                                    |
| cache                                   | caché (fem., with accent) _(model decision: approved strings mostly drop the accent; RAE spelling)_                                                                                                                        |
| web page / website                      | página web, páginas web (never "páginas webs") / sitio web                                                                                                                                                                 |
| menu bar / Dock / full screen           | barra de menús / Dock (macOS name, capitalised) / pantalla completa                                                                                                                                                        |
| set / remove (prose)                    | establecer / eliminar, quitar. Never "setear" or "remover".                                                                                                                                                                |
| meetup, Tech Talk                       | keep in English                                                                                                                                                                                                            |
| showcase (tag label)                    | galería _(model decision: the unapproved string's "Muestra" reads as "sample")_                                                                                                                                            |

**Docs house style**

- Section headings, in sentence case:
  - Eventos, Eventos de instancia
  - Métodos, Métodos de instancia, Métodos estáticos
  - Propiedades, Propiedades de instancia, Propiedades estáticas
  - Ejemplo(s), Uso, Notas específicas de la plataforma

  _(model decision: only one heading, "Métodos Estáticos", is in the approved sample, and it uses title case, which Spanish doesn't use)_

- Patterns:
  - "Evento: 'ready'" (101 of 104 approved). Never leave "Event:" in English.
  - "Clase: X"; "Proceso: …" (_model decision: no data_); "Objeto `X`", e.g. "Objeto `item`" (6 of 8 approved)
  - "Devuelve `T` - …" (5 of 7 approved; 90 of 95 overall). Never "Regresa" or "Volver". The event-argument heading "Returns:" is "Devuelve:" (_model decision: no data; matches the method form_).
  - "Emitido cuando …" (13 of 19 approved; also "Emitido antes de …", "Emitido después de …"). Never "Emite cuando".
  - "Se dispara cuando …" for "Fired when …" (_model decision: no data; MDN wording_)
  - "(opcional)" (52 of 52 approved)
  - "Por defecto es X." for "Defaults to X." Never "Por defecto a X", which is a calque.
- In parameter lists the type stays in English and as written: `string`, `boolean`, `Integer`, `Float`, `Double`, `Object`, `Function`, `any`. Write "<code>path</code> string (opcional) - …", never "cadena", "booleano", "Entero" or "Flotador".
- Inline tags: `_Experimental_`, `_Obsoleto_` (always masculine as a tag; agree the gender in prose: "una API obsoleta"). `_Readonly_` and the platform tags stay in English (never "SoloLectura").
- breaking-changes.md headings:
  - "Cambios incompatibles planeados en la API (X.0)"
  - "Eliminado: X", "Obsoleto: X", "Comportamiento modificado: X", "API modificada: X". Keep the label invariable whatever X's gender is. _(model decision: only 27 breaking-changes strings are approved, so these follow the unapproved majority (Eliminado 30, Obsoleto 19, API modificada 14). "Comportamiento modificado" is chosen to match "API modificada" from a 3/2/2/1 split.)_
- Abbreviations and notes: "Nota:" (and "Ten en cuenta que…" for "Note that…"); "p. ej." or "por ejemplo"; "es decir". Never leave "e.g." or "i.e." in English. _(model decision: approved strings mix e.g., ej., p. ej. and i.e.)_
- "See also:" is "Véase también:" (3 of 5 approved), and the link text is translated.
- Admonition titles and UI labels: Nota, Consejo (never "Tip"), Información, Advertencia, Precaución, Peligro, Importante.
- Default menu names in prose: Archivo, Edición, Ver, Ventana, Ayuda. Keep them in English when quoting code.

**Blog house style**

- "¡Electron X ya está disponible!" Never "ha sido liberado". _(model decision: no approved data; every existing translation uses the calque "liberado")_
- "¡El equipo de Electron se complace en anunciar el lanzamiento de Electron X!"
- Headings:
  - "Cambios en el stack"
  - "Nuevas características y mejoras"
  - "Cambios incompatibles"
  - "¿Y ahora qué?" (published, approved in 45 posts)
  - "[Novedades de 152](...)"
  - "Fin de soporte para X.x.y" (all existing strings use this)

  _(model decision: no approved strings for any of these. "¿Y ahora qué?" is the published, approved heading; keep it rather than churn 45 posts)_

- "[Notas de Node 20.11.1](...)"; "Electron 30 actualiza Chromium de `A` a `B`, Node de … y V8 de …"
- "Se añadió X." (approved and unapproved majority); "Se corrigió X."; "Se eliminó X."
- "Eliminado: X", "Obsoleto: X", "Comportamiento modificado: X": the same labels as docs breaking-changes.md.
- Month abbreviations in schedule tables: ene, feb, mar, abr, may, jun, jul, ago, sep, oct, nov, dic, keeping the English format ("E32 (Ago'24)").

**UI house style (`code.json`, `current.json`)**

- Use infinitives for buttons and actions: "Copiar", "Cerrar", "Buscar", "Editar esta página", "Volver a intentarlo". For the search button or field, use "Buscar" ("Búsqueda" is the noun).
- "Languages" is "Idiomas", never "Lenguajes" (that means programming languages).
- Keep both sides of `singular|plural` strings: `Una publicación|{count} publicaciones`.

**Typography and register**

- Use **tú** and tú imperatives everywhere: docs, tutorials, blog and UI ("Ejecuta", "Añade", "Consulta", "tu aplicación", "Ten en cuenta que…"). Never use usted or vosotros. _(model decision: approved strings are split roughly evenly, e.g. "tu aplicación" 18 vs "su aplicación" 16; Microsoft's Spanish guide and MDN use tú. When rewording a sentence next to usted-form `existing` strings, use tú anyway.)_
- Drop "Por favor" in instructions.
- **Neutral Spanish**: the locale is es-ES, but most translators are Latin American, so use vocabulary that works in both. _(model decision)_
  - Use: archivo, equipo, máquina, establecer, eliminar.
  - Avoid regional terms such as ordenador / computadora, fichero, coger, vale, and vosotros forms.
  - Don't "fix" existing strings only because they use ordenador or computadora.
- Always use the opening marks ¿ and ¡.
- No space before `: ; ! ?`. Use straight double quotes "…" in prose (the approved usage). Keep any quotes that wrap code values, such as `'guest'`, exactly as in the English.
- Use sentence case for headings, titles and UI labels. Only the first word and proper nouns are capitalised: "Consideraciones de seguridad", "Buenas prácticas" (Fundéu prefers this to "Mejores prácticas"). This is the approved majority, 28 to 7.
- RAE spelling: "solo" (no accent); accents on capitals ("Árbol"); "esta" vs "está".
- Never translate or alter product names: Electron (not "Electrón"), Node or Node.js (not "Nodo"), MAS (not "MAC").
- Accepted anglicisms: sandbox, callback, listener, script, framework, token, prompt, flag, pull request, upstream, userland, nightly, stack.
- Avoid these anglicisms: soportar (use admitir), liberar (use publicar), crashear (use fallar), setear (use establecer), remover (use eliminar), librería (use biblioteca), deprecado (use obsoleto).

**Pitfalls (seen in approved strings; don't copy them)**

- Translating identifiers inside code: "<code>ruta</code>", "<code>alto</code>", "<code>elemento</code>", "<code>Contenido web</code>" (#7570609, #7035171, #7570271). This breaks a hard rule.
- Translating type names in parameter lists: "cadena", "booleano", "Entero", "Íntegro", "Flotador" (#7253853, #7574039, #7035049).
- Wrong "Returns" verb and garbled sentences: "Volver `WebContents[]` a la matriz de todo el caso" (#7571399), "Regresa" (#7040223).
- Leaving headings or tags in English or mistranslating them:
  - "Class: Session" (#7040245), "Event: 'did-attach-webview'" (#7572241), "`details` Object" (#7034597)
  - "SoloLectura" for `_Readonly_` (#7034821)
  - link text left as "renderer process" (#7042841)
- Calques: "Por defecto a X" (#7574327), "cambios de ruptura" (#7026487), "versión liberada" / "libere" (#7025581), "crasheo" (#7573951), "bandera" for flag (#7553031).
- Nonsense or truncated translations:
  - "Breaking Changes" as "Restaurar archivos borrados" (#7026475)
  - "Languages" as "Lenguajes" (#7552033)
  - a sentence cut off after "i.e." (#7571435)
- Altered names and typos: "Electrón" / "Nodo" (#7551049), "MAS" as "MAC" (#7042899), "venta" for "ventana" (#7553033), "Módulos de Process Renderer" (#7025439).
- **Published headings that are wrong** (approved and live): "Breaking Changes" as "Restaurar archivos borrados" (39 posts); title case in "Métodos de Instancia", "Eventos de Instancia". Use the forms above.

### German (de)

Evidence: 836 approved strings (481 of them differ from the English; the rest are code, identifiers and `Event: 'x'` headings) out of 1,669 strings in the sample. Approved usage is thin and often inconsistent, so many entries below are `(model decision: …)`, based on Duden orthography, the Microsoft German localization style guide and MDN German.

**Terminology**

| English                                   | German                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| main process                              | Hauptprozess (der). Not "Main-Prozess" (that form only appears in the old glossary).                                                                                                                                                                                                                                                                                                   |
| renderer process / renderer               | Renderer-Prozess (der) / der Renderer                                                                                                                                                                                                                                                                                                                                                  |
| preload script                            | Preload-Skript (das) (model decision: approved strings use "Preload-Script" 5×, but Duden and Microsoft spell it "Skript")                                                                                                                                                                                                                                                             |
| utility process                           | Utility-Prozess (der); `UtilityProcess` stays as code                                                                                                                                                                                                                                                                                                                                  |
| context isolation                         | Kontextisolierung (die) (model decision: approved usage is split 2/2/1 between Kontextisolierung, Kontext-Isolation and Kontextisolation; Duden prefers the closed compound, and "Isolierung" matches the approved 7299784). `contextIsolation` stays as code.                                                                                                                         |
| sandbox / sandboxed / unsandboxed         | Sandbox (die) / in einer Sandbox ausgeführt, Sandbox-Prozess / ohne Sandbox. Never "gesandboxt". Process sandboxing: Prozess-Sandboxing.                                                                                                                                                                                                                                               |
| code signing / to sign                    | Code-Signierung (die) / signieren; code-signed: code-signiert                                                                                                                                                                                                                                                                                                                          |
| notarization / to notarize                | Notarisierung (die) / notarisieren (model decision: approved "Beglaubigung" 2×, but Apple's German developer docs say "Notarisierung", and "Beglaubigung" means certification in German)                                                                                                                                                                                               |
| native module / native addon              | natives Modul, native Module / Addon (das, pl. Addons). Not "systemeigenes Modul".                                                                                                                                                                                                                                                                                                     |
| wrapper / to wrap                         | Wrapper (der) / kapseln (model decision: no evidence)                                                                                                                                                                                                                                                                                                                                  |
| callback (prose)                          | Callback (der, pl. Callbacks); `callback` stays when it's a parameter name (model decision: Microsoft and MDN German style; "Rückruf" sounds like a phone call)                                                                                                                                                                                                                        |
| thread / thread-safe / main thread        | Thread (der) / threadsicher / Hauptthread (model decision: no evidence; Microsoft terms)                                                                                                                                                                                                                                                                                               |
| process / child process                   | Prozess (der) / untergeordneter Prozess (model decision: one approved "Child-Prozess"; "untergeordnet" matches the approved glossary 7551033, the approved "untergeordnete Fenster" for child windows, and Microsoft)                                                                                                                                                                  |
| garbage collection / garbage-collected    | Garbage Collection (die) / "wird von der Garbage Collection freigegeben" (model decision: no evidence; Microsoft and MDN German use it)                                                                                                                                                                                                                                                |
| support (verb / noun)                     | unterstützen / Unterstützung (approved 9 of 10). Never "supporten". "Support" is only for end-of-support and the support policy (Support-Richtlinie).                                                                                                                                                                                                                                  |
| breaking change(s)                        | Breaking Change (der, pl. Breaking Changes) (model decision: approved usage is split between "Breaking-Änderung" 2×, "Breaking Change" 1× and "Wichtige Änderung" 1×; Microsoft German docs use "Breaking Changes", and the hybrid form is a half-calque)                                                                                                                              |
| deprecated / deprecation warning          | veraltet, "als veraltet markiert" / Veraltungswarnung (die). Tag: `_Veraltet_`. Never "deprecated" or "abgekündigt".                                                                                                                                                                                                                                                                   |
| feature                                   | Funktion (die) (approved 5 of 7); feature-rich: funktionsreich. "Feature" only in fixed names.                                                                                                                                                                                                                                                                                         |
| release (noun) / to release               | Release (das, pl. Releases) for a published build; Version for a version number; Veröffentlichung for the act of releasing / veröffentlichen                                                                                                                                                                                                                                           |
| stable / beta / alpha / nightly           | stabil (adjective), Stable-Kanal / Beta / Alpha / Nightly (capitalised as nouns: "die Beta", "Nightly-Builds")                                                                                                                                                                                                                                                                         |
| end-of-life / end of support              | Ende des Supports ("hat das Ende des Supports erreicht"). EOL stays EOL. (model decision: blog strings split 8/8 between this and "Ende der Unterstützung"; this form matches "Support-Richtlinie" and Microsoft lifecycle pages)                                                                                                                                                      |
| frameless window                          | rahmenloses Fenster (model decision: no approved evidence)                                                                                                                                                                                                                                                                                                                             |
| taskbar / system tray                     | Taskleiste / Infobereich (the Windows German UI terms). `Tray` stays as code or a class name. (model decision: no approved evidence)                                                                                                                                                                                                                                                   |
| clipboard                                 | Zwischenablage (die)                                                                                                                                                                                                                                                                                                                                                                   |
| crash reporter / crash report             | Crash-Reporter (der) / Absturzbericht (der); `crashReporter` stays as code (model decision: no approved evidence)                                                                                                                                                                                                                                                                      |
| CLI switch / Chromium or V8 flag          | Befehlszeilenschalter (der) / Flag (das, pl. Flags) (model decision: no evidence; Microsoft terms)                                                                                                                                                                                                                                                                                     |
| bug / GitHub issue                        | Fehler / Issue (das, pl. Issues); "Problem" only for the general sense ("Sicherheitsproblem") (model decision: approved strings only use the general sense)                                                                                                                                                                                                                            |
| pull request                              | Pull Request (der, pl. Pull Requests) (model decision: no evidence; Microsoft and Azure DevOps German)                                                                                                                                                                                                                                                                                 |
| maintainer / contributor                  | Maintainer (der, pl. Maintainer) / Mitwirkende (pl.), "die Mitwirkenden" (model decision: no evidence; gender-neutral and matches Microsoft)                                                                                                                                                                                                                                           |
| upstream                                  | Upstream (in compounds: Upstream-Chromium, Upstream-Entwicklung) (model decision: approved usage is split between "Upstream-Chromium" and "Vorgelagerte Entwicklung"; the second is a calque)                                                                                                                                                                                          |
| userland                                  | Userland (das)                                                                                                                                                                                                                                                                                                                                                                         |
| app / application / desktop app           | App (die, pl. Apps) / Anwendung (die) / Desktop-App. Not "Applikation".                                                                                                                                                                                                                                                                                                                |
| cross-platform                            | plattformübergreifend (model decision: approved "plattformunabhängig" 1× and "Multi-Plattform" 1×; Microsoft uses "plattformübergreifend")                                                                                                                                                                                                                                             |
| web contents (prose) / web page / website | Webinhalte (pl.) / Webseite / Website. Don't mix up Webseite (a page) and Website (a site). `webContents` and `WebContents` stay as code.                                                                                                                                                                                                                                              |
| browser window                            | Browserfenster (das); `BrowserWindow` stays as code                                                                                                                                                                                                                                                                                                                                    |
| event / method / property / instance      | Ereignis (das) / Methode / Eigenschaft / Instanz (model decision for "event": approved prose is split 16/14 between Event and Ereignis; Microsoft and MDN German use "Ereignis", and so does the section heading "Ereignisse")                                                                                                                                                         |
| session (prose)                           | Sitzung (die); `session` and `Session` stay as code                                                                                                                                                                                                                                                                                                                                    |
| Promise (prose)                           | Promise (das, pl. Promises); `Promise` stays as code. States: ausstehend (pending), erfüllt (fulfilled), abgelehnt (rejected), abgeschlossen (settled). "resolves with X": "wird mit X aufgelöst"; "rejects": "wird abgelehnt". Never "Versprechen". (model decision: approved uses the article "eine Promise" once and "das Versprechen" once; the neuter article follows MDN German) |
| token / prompt (LLM)                      | Token (das, pl. Tokens) / Prompt (der, pl. Prompts) (model decision: no evidence)                                                                                                                                                                                                                                                                                                      |
| IPC                                       | IPC; spelled out: Interprozesskommunikation                                                                                                                                                                                                                                                                                                                                            |
| user / developer                          | Benutzer (approved 15 vs Nutzer 3) / Entwickler                                                                                                                                                                                                                                                                                                                                        |
| binary                                    | Binärdatei (die)                                                                                                                                                                                                                                                                                                                                                                       |
| best practices                            | bewährte Methoden (in prose); the sidebar label "Bewährte Verfahren" is approved                                                                                                                                                                                                                                                                                                       |
| meetup, Tech Talk, showcase (tag label)   | keep in English                                                                                                                                                                                                                                                                                                                                                                        |

**Docs house style**

- Section headings (model decision: the only approved one, "Static Methods", was approved untranslated; MDN German translates them):
  - Ereignisse, Instanzereignisse
  - Methoden, Instanzmethoden, Statische Methoden
  - Eigenschaften, Instanzeigenschaften, Statische Eigenschaften
  - Beispiel / Beispiele, Verwendung, Plattformhinweise (approved), Plattformspezifische Hinweise
- Patterns:
  - "Event: 'ready'" and "Class: X" stay **in English, unchanged** (approved 84/84 and 1/1). They work like identifiers. Never change the event name.
  - "Process: [Main](…), [Renderer](…)" becomes "Prozess: [Main](…), [Renderer](…)". Keep the process-type link texts Main, Renderer and Utility as they are. (model decision: no evidence)
  - "X Object" as the title of an API structure page becomes "X-Objekt" (model decision). In parameter lists, `` `details` Object ``, `` `listener` Function `` and `` `hostname` string `` are **type names**: keep `Object`, `Function` and `string` in English.
  - "Returns `T` - …" becomes "Gibt `T` zurück - …" (approved). Keep the ASCII " - " separator.
  - "Returns:" becomes "Gibt zurück:" (model decision: matches the approved "Gibt `T` zurück").
  - "Emitted when …" becomes "Wird ausgelöst, wenn …" (approved majority 6 of 13 over "Emittiert", "gesendet" and "gefeuert"). "Fired when …" also becomes "Wird ausgelöst, wenn …". Always put a comma before "wenn".
  - "(optional)" stays "(optional)" (approved).
  - "Defaults to X." and "Default is X." become "Standardwert ist X." (approved 6 of 7).
  - "Can be `a` or `b`." becomes "Kann `a` oder `b` sein." "Possible values are:" becomes "Mögliche Werte sind:"
  - Method and parameter descriptions use the 3rd person: "Resizes the window" becomes "Ändert die Größe des Fensters", and "Enable or disable X" becomes "Aktiviert oder deaktiviert X" (approved).
  - Module summary lines ("Create and control browser windows.") become infinitive phrases: "Browserfenster erstellen und steuern." (model decision: approved summaries mix du, Sie, nominal and 3rd-person forms)
- Inline tags: `_Experimentell_`, `_Veraltet_` (model decision for `_Experimentell_`: no evidence). `_Readonly_` and the platform tags stay in English.
- breaking-changes.md headings (from approved 7026491–7026503):
  - "Geplante Breaking Changes in der API (X.0)" (model decision)
  - "Entfernt: X", "Veraltet: X", "Verhalten geändert: X", "API geändert: X"
  - "Standardwert geändert: X" (model decision: one approved string says "Standard geändert", but "Standardwert" is unambiguous and matches "Standardwert ist X")
- Code comments: `// Veraltet`, `// Ersetzen durch` (model decision: five different variants appear), `// Entfernt in Electron N`, `// Schlecht` / `// Gut` (approved), `// Im Hauptprozess`.
- Abbreviations and notes:
  - "Note:" / "**Note:**" becomes "Hinweis:" / "**Hinweis:**". "Please note that" becomes "Beachten Sie, dass".
  - "e.g." becomes "z. B." (model decision: approved usage is "z.B." 5× vs "z. B." 3×; Duden requires the space).
  - "i.e." becomes "d. h." (model decision: no correct approved instance).
  - "etc." becomes "usw." (approved 7 vs 1).
  - "See X" becomes "Siehe X". "For more information, see X" becomes "Weitere Informationen finden Sie in X." (approved).
- Platforms: "on macOS" becomes "unter macOS / Windows / Linux" (approved 9 vs "in" 3 and "auf" 3).
- Instruction headings use the infinitive: "Do not enable X" becomes "X nicht aktivieren", and "Enable context isolation" becomes "Kontextisolierung aktivieren" (approved majority in security.md).
- Default menu names in prose: Datei, Bearbeiten, Ansicht, Fenster, Hilfe. Keep them in English when quoting code (model decision).

**Blog house style**

- "Electron X wurde veröffentlicht!" (model decision: this is unapproved, but all 8 posts use it identically and it's natural German)
- "Das Electron-Team freut sich, die Veröffentlichung von Electron X ankündigen zu können!" (used identically in all posts)
- Headings (model decisions; there is no approved evidence):
  - "Stack-Änderungen" (published, approved in 38 posts)
  - "Neue Funktionen und Verbesserungen"
  - "Breaking Changes"
  - "Wie geht es weiter?"
  - "Ende des Supports für X.x.y"
- "New in [Chrome N](…)" becomes "Neu in [Chrome N](…)". "[Node N notes](…)" becomes "[Versionshinweise zu Node N](…)" (model decision: the existing "Anmerkungen zu" reads like a calque).
- Change-list items put the participle at the end:
  - "Added X." becomes "X hinzugefügt."
  - "Fixed X." becomes "X behoben." or "Fehler behoben, durch den …"
  - "Improved X." becomes "X verbessert."
- "Removed: X" becomes "Entfernt: X", and "Deprecated: X" becomes "Veraltet: X", the same as in docs.
- tags.yml and UI: "Blogbeitrag / Blogbeiträge", written closed (model decision: approved is split 2/2 with "Blog-Beiträge"; Duden writes it closed).

**Typography and register**

- **Register: "Sie" everywhere**: docs, blog and UI, with "Sie"-imperatives ("Führen Sie … aus", "Beachten Sie"). In approved strings, Sie wins 48 to 28, and Sie dominates the newer approved docs and blog strings (most of security.md from 7320476, the glossary, ipc-main, session, blog 7602453). (model decision for the UI: its few approved strings use du 6× vs Sie 2×, but one register across the site matters more.) UI labels and buttons use the infinitive and need no pronoun: "Diese Seite bearbeiten", "Code in die Zwischenablage kopieren" (approved pattern); "Try again" becomes "Erneut versuchen".
- Never mix du and Sie within a page. If neighbouring `existing` strings use du, still write Sie and don't copy du.
- Compounds (Duden): never split a compound with a space.
  - English and product-name parts are joined with a hyphen: Electron-App, Electron-Team, Node.js-Integration, Chromium-Release, Preload-Skript, Renderer-Prozess, Desktop-App, Remote-Inhalte, CSP-HTTP-Header.
  - Native German compounds are written closed: Hauptprozess, Browserfenster, Webinhalte, Zwischenablage, Instanzmethoden.
  - With inline code, either hyphenate right after the code span ("das `ready`-Ereignis", "das `session`-Modul") or put the noun first ("das Modul `session`", "die API `desktopCapturer.getSources`"). Never write "das `session` Modul". (model decision: approved strings split them with a space 25×, which Duden calls an error)
- Capitalise English loanwords used as nouns: die App, der Callback, das Promise, das Flag, das Issue, der Pull Request, die Sandbox, das Framework, das Release, der Renderer, der Handler, der Listener. Multi-word English terms stay open: Pull Request, Breaking Change, Garbage Collection.
- Genders of common loanwords:
  - die: App, API, Sandbox, Session (prose: Sitzung)
  - der: Thread, Callback, Wrapper, Handler, Listener, Cache, Build, Prompt, Pull Request, Breaking Change
  - das: Promise, Event (only inside "Event: 'x'"), Flag, Issue, Release, Token, Framework, Addon, Tag (an HTML tag: "das `<webview>`-Tag")
- Quotation marks: „…“ in prose (model decision: approved prose mostly has straight `"…"`, and only 7320548 uses „…“). This also applies around UI placeholders: `Suchergebnisse für „{query}“`. Don't change quotes inside code, inside the single-quoted values in `tags.yml`, or in "Event: 'x'".
- Dashes: an English em dash `—` or a spaced `-` used as a dash in prose becomes a spaced en dash `–`. Keep the ASCII `-` separator in "`name` type - description" and "Returns `T` - …" lines.
- Commas: German needs a comma before subordinate clauses (wenn, dass, ob, weil, als) and infinitive clauses with "um … zu". Approved strings often leave it out; don't copy that.
- Genitive: write "Apples Mac App Store" and "Electrons Standardverhalten" (or "das Standardverhalten von Electron"). Never write "Apple's".
- Headings use sentence case (German nouns are capitalised anyway). Don't copy English Title Case onto adjectives and verbs.
- Gender-inclusive language: prefer neutral forms (Mitwirkende, Entwicklerteam, "Vorsitz" for Chair). Don't use gender characters (`:`, `*`, `_`): `_` breaks Markdown. Where no neutral form exists, use the standard form (Benutzer, Entwickler).
- Numbers: keep numeric values, versions and sizes as in the English (`0.0`, `48x48`, `v27.0.0`). Use the decimal comma only in plain prose numbers.

**Pitfalls (seen in approved strings; don't copy them)**

1. **Changing text inside code spans or API headings.** 7604391 `callback` became `Callback`, 7604359 `continue-activity-error` became `Continue-Activity-error`, 7604265 `will-quit` became `will-emit`, and 7053097 the heading "Event: 'will-quit'" became "Event: 'before-quit'".
2. **Translating type names** in parameter lists: 7570701 "`hostname` zeichenkette", 7037869 "`listener` Funktion", 7034597 "`details` Objekt". Keep `string`, `Function` and `Object`.
3. **Compounds split with a space.** 7040205 "`session` Modul", 7033905 "Seiten Sichtbarkeit", 7574151 "Desktop Verzeichnis", 7042985 "Electron Apps".
4. **Missing comma before "wenn" or "ob"**: 7571435 "Emittiert wenn …", 7573801 "Gibt an ob …".
5. **Mixing du and Sie** on one page: in security.md, 7320550 uses "kannst du" while the strings around it use Sie. 7053031 "Kontrolliere … deiner Anwendung" also uses du.
6. **Reflowed line breaks in docs**: 93 approved docs strings don't keep the English `\n` positions (for example 7025591). Part 2 requires the same line breaks.
7. **Wrong abbreviations and calques.**
   - "i.e." was rendered as "z.B." (7025647) and "daher" (7571435).
   - "Versprechen" for Promise (7603563).
   - "Tieftauchgänge" for deep dives (7593508): use "ausführliche technische Einblicke".
   - "Vorgelagerte Entwicklung" (7551985).
   - "Beglaubigung" for notarization (7042929).
8. **English left untranslated in approved strings**: prose 7551061 and 7030807 "web pages"; link text in 7042897 "See also: process, renderer process". Translate link text.
9. **Approved typos and stray formality errors**: 7552059 "weren", 7030861 "Instanze", 7042883 "steurert", and 7320488 "in ihrer Verantwortung" (should be "Ihrer").

- **Published API headings that are wrong** (approved and live): "Instance Methods" as "Beispiel Methoden" (means "example methods", 32 pages), "Usage" as "Beispiel", "Instanz Eigenschaften" with a space, "Static Methods" left in English. Use the forms above.

### Russian (ru)

Evidence: 747 approved strings in a 26-file sample (UI, API pages, tutorials, glossary, breaking-changes). No blog string in the sample is approved, and several API heading patterns don't appear at all. Entries marked `(model decision: …)` were decided from Russian technical-writing conventions (Microsoft Russian style guide, MDN ru, Мильчин) because approved usage was missing, inconsistent or wrong. Every other entry follows the approved majority.

**Terminology**

| English                                    | Russian                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| main process                               | основной процесс (approved 6 vs "главный процесс" 3). Never "главный (main) процесс" in running text.                                                                                                                                                                                                      |
| renderer process / renderer                | процесс отображения (approved 12, including the glossary and process-model). "Renderer" on its own is also "процесс отображения". Don't use "процесс рендеринга", "рендерер", "графический процесс" or "визуализатор".                                                                                     |
| preload script                             | скрипт предварительной загрузки (`preload` stays when it's the option name)                                                                                                                                                                                                                                |
| utility process                            | служебный процесс (`utilityProcess` stays as code) (model decision: no evidence; "служебный" is the standard Russian rendering of "utility")                                                                                                                                                               |
| context isolation                          | изоляция контекста (`contextIsolation` stays as code) (model decision: the approved strings leave it in English; this is the natural term)                                                                                                                                                                 |
| sandbox / sandboxed                        | песочница / "в песочнице", "изолированный в песочнице" (`sandbox` stays as an option name)                                                                                                                                                                                                                 |
| code signing / notarization                | подписывание кода (the signature itself: "подпись кода") / нотаризация (model decision: no approved evidence; these are the standard terms in MS and Apple ru docs)                                                                                                                                        |
| native module / native addon               | нативный модуль / нативное дополнение (Node.js addons: "дополнения Node.js") (model decision: the glossary's approved "собственный модуль" reads as "your own module"; approved strings use the adjective "нативный" 6 times elsewhere)                                                                    |
| native (adjective: native UI, native tabs) | нативный                                                                                                                                                                                                                                                                                                   |
| wrapper / to wrap                          | оболочка / оборачивать, обернуть                                                                                                                                                                                                                                                                           |
| callback (prose)                           | функция обратного вызова. `callback` stays when it's a parameter name. (model decision: approved strings only show the code form)                                                                                                                                                                          |
| thread / thread-safe                       | поток / потокобезопасный (model decision: no evidence)                                                                                                                                                                                                                                                     |
| process / child process                    | процесс / дочерний процесс                                                                                                                                                                                                                                                                                 |
| garbage collection                         | сборка мусора; "собирается сборщиком мусора" (model decision: no evidence)                                                                                                                                                                                                                                 |
| support (verb / noun)                      | поддерживать / поддержка ("поддерживается в Electron")                                                                                                                                                                                                                                                     |
| breaking change(s)                         | критическое изменение / критические изменения (approved 3). Never "важные изменения" or "ломающие изменения".                                                                                                                                                                                              |
| deprecated / deprecation warning           | устаревший, "устарел(а/о)" / предупреждение об устаревании. Never "обесценивание".                                                                                                                                                                                                                         |
| feature                                    | возможность (MDN ru); функциональность only for "functionality", and функция only for a function in code. Never "фича".                                                                                                                                                                                    |
| release (noun)                             | выпуск, or версия for a specific numbered version; the act of releasing: "выпуск" (model decision: approved evidence is 1 string; "выпуск" is the MS term, so avoid "релиз")                                                                                                                               |
| stable / beta / alpha / nightly            | стабильная / бета / альфа / nightly (model decision: no evidence)                                                                                                                                                                                                                                          |
| end-of-life / end of support               | окончание поддержки ("Окончание поддержки версии 27.x.y")                                                                                                                                                                                                                                                  |
| frameless window                           | окно без рамки (model decision: no evidence)                                                                                                                                                                                                                                                               |
| taskbar / system tray                      | панель задач / трей: "значок в трее", "системный трей". `Tray` stays as code.                                                                                                                                                                                                                              |
| clipboard                                  | буфер обмена (model decision: used consistently in the unapproved UI strings; it's the standard MS term)                                                                                                                                                                                                   |
| crash / crash reporter                     | сбой / система отчетов о сбоях (`crashReporter` stays as code) (model decision: "сбой" is approved once; nothing approved for the reporter)                                                                                                                                                                |
| CLI switch / Chromium or V8 flag           | ключ командной строки / флаг (model decision: "флаг" is approved for `-v`; "ключ" keeps switches apart from flags)                                                                                                                                                                                         |
| bug / GitHub issue                         | ошибка / issue (Latin, undeclined; prefer "issue на GitHub"; if agreement is unavoidable, treat it as feminine). Use "проблема" only for a problem in general ("проблемы безопасности"). (model decision: GitHub's ru calques "проблема" and "запрос на вытягивание" are unfamiliar to Russian developers) |
| pull request                               | pull request (Latin, masculine: "этот pull request") (model decision: same reason)                                                                                                                                                                                                                         |
| maintainer / contributor                   | мейнтейнер / участник (model decision: no evidence; these are the usual open-source terms)                                                                                                                                                                                                                 |
| upstream                                   | upstream (Latin; as a modifier with a hyphen: "upstream-проекты")                                                                                                                                                                                                                                          |
| userland                                   | пользовательское пространство (as in the approved glossary)                                                                                                                                                                                                                                                |
| app / desktop app / cross-platform         | приложение / настольное приложение / кроссплатформенный (model decision on spelling: the approved "кросс-платформенный" isn't the dictionary form)                                                                                                                                                         |
| web contents / web content                 | веб-содержимое (`webContents` stays as code). Never "сетевой контент".                                                                                                                                                                                                                                     |
| Promise (prose)                            | Promise (Latin, undeclined: "возвращает Promise"; approved 7 vs "промис" 1). States: resolves → разрешается; rejects → отклоняется; is fulfilled → выполняется; settled → завершается.                                                                                                                     |
| token / prompt (LLM)                       | токен / промпт (model decision: no evidence; "запрос" would clash with "request")                                                                                                                                                                                                                          |
| session                                    | сеанс (approved 8 vs "сессия" 1)                                                                                                                                                                                                                                                                           |
| instance                                   | экземпляр                                                                                                                                                                                                                                                                                                  |
| listener / handler                         | слушатель / обработчик                                                                                                                                                                                                                                                                                     |
| directory / folder                         | каталог / папка (папка only for user-facing Finder or Explorer folders)                                                                                                                                                                                                                                    |
| throw an exception                         | выбрасывать исключение (model decision: approved strings vary between "бросит" and "кидая")                                                                                                                                                                                                                |
| tutorial / guide / best practices          | руководство / руководство / рекомендации                                                                                                                                                                                                                                                                   |
| URL                                        | URL (not "URL-адрес"; approved 20 vs 0)                                                                                                                                                                                                                                                                    |
| web page / web technologies                | веб-страница / веб-технологии (always hyphenated)                                                                                                                                                                                                                                                          |
| showcase (tag label)                       | Витрина (model decision: the existing "Примеры" collides with code examples)                                                                                                                                                                                                                               |

Keep in Latin script, as the shared list says: ASAR, IPC, IME, MAS, OSR, CRT, DMG, MSI, Mojo, V8, webview, DevTools, Squirrel, and every product name (Electron, Chromium, Node.js, npm, GitHub…). Never transliterate them ("Электрон", "Хромиум").

**Docs house style**

- Section headings (model decision for all except "Статические методы": they don't appear in the sample, so these are the forms that parallel the approved one):
  - События, События экземпляра
  - Методы, Методы экземпляра, Статические методы (approved)
  - Свойства, Свойства экземпляра, Статические свойства
  - Пример / Примеры, Использование, Примечания для платформ (approved "Платформа заметок" is wrong)
- Patterns:
  - "Событие: 'ready'" (approved 40+), "Класс: Session" (approved)
  - "Процесс: [основной](…), [отображения](…), [служебный](…)": each link text agrees with "процесс" (model decision: no evidence; this keeps the label short and grammatical)
  - Structure-page headings "X Object" → "Объект X". Parameter lines such as `` `details` Object `` are type annotations: keep "Object" in English and in its original position (see Pitfalls).
  - "Возвращает `T` - …" (approved). The event-arguments heading "Returns:" → "Возвращает:" (model decision).
  - "Происходит, когда …" for "Emitted when …" (approved 5 vs "Возникает" 3; "Emitted once, when …" → "Происходит один раз, когда …"). "Срабатывает, когда …" for "Fired when …" (model decision: no evidence; keeps the two English verbs distinct, as French does).
  - "(опционально)" (approved 21 vs "(необязательно)" 2)
  - "По умолчанию `X`." (approved 10/10). Mid-line: "- по умолчанию `X`".
- In parameter, return and property lines, keep the English `-` (hyphen with spaces) and start the description after it in lower case: "`path` string - абсолютный путь…" (approved: lower case 23 vs upper case 14). Never translate or move the type (`string`, `boolean`, `Object`, `Function`, `string[]`, `Promise<void>`).
- "Returns `Promise<void>` - Resolves when …" → "Возвращает `Promise<void>` - разрешается, когда …", not "Разрешение после …".
- Inline tags: `_Экспериментально_`, `_Устарело_` (model decision: no evidence; this matches the approved breaking-changes label "Устарело"). `_Readonly_` and the platform tags stay in English. Unapproved strings that write "Только чтение" are wrong.
- breaking-changes.md headings:
  - "Запланированные критические изменения API (X.0)"; "Критические изменения API (X.0)"
  - "Удалено: X", "Устарело: X", "Изменение поведения: X", "Изменение API: X", "Изменено значение по умолчанию: X". These match the approved definitions list. Use the neuter "Удалено", not "Удален".
  - Code comments: "// Устарело", "// Заменить на"
- Abbreviations and notes:
  - "Note:" → "Примечание:"; "Note that …" → "Обратите внимание, что …" (approved 3)
  - "e.g." → "например" ("(например, …)"; approved 2 vs "напр." 1)
  - "i.e." → "т. е." (with a space, per Мильчин)
- Menu names in prose: Файл, Правка, Вид, Окно, Справка (model decision: these are the standard Windows ru menu names). Keep them in English when quoting code.
- Platforms: "на macOS", "на Windows", "на Linux" (approved 11 vs "в macOS" 1).
- Headings that describe an action use a verbal noun ("Использование скриптов предварительной загрузки"). Headings that give advice use the imperative ("Загружайте только безопасный контент").

**Blog house style** (no approved blog strings; the forms below are the consistent existing translations, adopted as model decisions)

- "Electron X.0.0 вышел!"; "Команда Electron рада объявить о выпуске Electron X.0.0!"
- "Изменения стека"; "Новые возможности и улучшения"; "Что дальше?"; "[Новое в 152](...)"; "Критические изменения" (never "Важные изменения"); "Окончание поддержки версии 36.x.y"
- "Added X." → "Добавлен(а/о/ы) X.", with the participle agreeing with the head noun: "Добавлен метод `x`.", "Добавлена поддержка …", "Добавлено событие …", "Добавлены параметры …".
- "Fixed X." → "Исправлен(а/о/ы) X."; "Fixed an issue where …" → "Исправлена ошибка, из-за которой …".
- "Removed: X" → "Удалено: X"; "Deprecated: X" → "Устарело: X" (the same as in docs).
- "Introducing X" → "Представляем X".

**Website UI**

- Buttons and commands use the infinitive: "Копировать", "Закрыть", "Отменить". States use the short participle: "Скопировано". Use "Назад" / "Далее" (approved). Error prompts use the polite imperative: "Повторите попытку" (approved).
- Plural strings (`One post|{count} posts`): Docusaurus selects forms for ru in the order one|few|many. Write **three** forms, all with the placeholder: `{count} запись|{count} записи|{count} записей`. Never write a literal "Один" form, because it would also show for 21, 31…. Never write only two forms, because the second would show for 2–4 ("2 постов"). For reading time: `{readingTime} мин. чтения` in all three forms.

**Typography and register**

- Address the reader indirectly, as MDN ru requires: prefer impersonal constructions ("Это можно сделать…", "Подробнее см. …", "Исчерпывающую информацию можно найти в …") over "you" sentences. Step-by-step instructions still use imperatives ("Выполните", "Добавьте"). When "вы" is unavoidable, write it lower case (approved 42 vs capitalised "Вы" mid-sentence 15). Never use "ты".
- Quotation marks: «…» in prose, with „…“ for quotes inside quotes (model decision: approved strings copy the English straight quotes, but «» is the Russian norm). That includes UI strings: `«{tagName}»`. Keep straight quotes inside code, and keep the quotes in "Событие: 'x'" as they are.
- Dash: use the em dash with spaces ( — ) in prose ("HTML-файл — это точка входа") (model decision: approved strings misuse `-`). Keep the English `-` only as the separator in parameter, return and property lines.
- ё: always write "ё" ("ещё", "тёмный", "её", "всё"), as MDN ru requires. Approved strings mix both; existing ones are fixed in a later pass.
- "по умолчанию" is always two words with no hyphen.
- Product and API names are never inflected and never get Russian endings ("Electron'а", "EventEmitter'ом"). Use a generic noun in front when Russian grammar needs a case: "приложение Electron" (approved 5 vs "Electron-приложение" 0), "в Electron", "команда Electron", "является экземпляром `EventEmitter`". Treat Electron as masculine ("Electron вышел"), and API as masculine ("API был изменен").
- Latin vs Cyrillic: keep Latin for product names, acronyms and the terms marked Latin above (pull request, issue, upstream, nightly, Promise, DevTools). Everything else gets a real Russian term from the table. Don't use slang transliterations such as "фича" or "колбэк". "коммит" is fine, but only for git commits.
- Keep "..." as written in the source; don't replace it with "…".

**Pitfalls in approved strings (don't copy)**

- Strings approved while still in English: 22 prose strings in security.md and elsewhere, e.g. 7320560 ("Context isolation is an Electron feature…").
- Code spans changed or translated: `calllback` (7604401), `<code>объектом</code>` for `Object` (7604787), `WebContents[]` cut to `WebContents` (7571399).
- Type names translated or moved: "`languages` строка[]" (7576287), "Строка `path`" (7576255), "Function (Функция)" (7037869), "Объект `details`" in a parameter line (7034597).
- Electron transliterated or inflected: "Электрон" (7320474, 7320476), "Electron'а" (7042925).
- Capitalised "Вы", sometimes mixed with "вы" in the same string (7042925, 7604263).
- "Promise resolves" rendered as the noun "Разрешение после …" (7570433, 7570485).
- Typo "(опиционально)" (7574039, 7574819).
- Mistranslations: "Платформа заметок" for "Platform notices" (7033923); "заявка" for "application" (7025593); "Модули графического процесса" (7025439) and "процесс рендеринга" (7037829), both off-term for "процесс отображения"; "Важные изменения" for "Breaking changes" (7545591).
- "по-умолчанию" with a hyphen (7026495); "веб браузер" or "веб технологии" without the hyphen (7320474); a hyphen used as a dash in prose (7051297).
- **Wrong-language labels in published breaking-changes headings**: "Obsoleto:" (Spanish, 10×) and "Comportement modifié:" (French) instead of "Устарело:" / "Изменение поведения:".

### Brazilian Portuguese (pt-BR)

Write Brazilian Portuguese only. Approved strings are thin (454 in the sample, almost none in the blog), so many entries below are marked `(model decision: …)`. Those follow the Microsoft pt-BR localization style guide and MDN pt-BR usage. They take precedence over older approved strings that disagree with them.

**Terminology**

| English                           | Brazilian Portuguese                                                                                                                                                                                                                                                                                                       |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| main process                      | processo principal                                                                                                                                                                                                                                                                                                         |
| renderer process / renderer       | processo de renderização / renderizador. Never "processo de processador" or "processo renderer".                                                                                                                                                                                                                           |
| preload script                    | script de pré-carregamento (model decision: approved "script de preload" comes from 3 low-quality strings in one file; tutorials and security.md use "pré-carregamento", and "pré-carga" is also in use, so pick one Portuguese form)                                                                                      |
| utility process                   | processo utilitário (`utilityProcess` stays as code) (model decision: no evidence; a plain Portuguese term matches "processo principal")                                                                                                                                                                                   |
| process / child process           | processo / processo filho (model decision: no evidence; standard term)                                                                                                                                                                                                                                                     |
| context isolation                 | isolamento de contexto                                                                                                                                                                                                                                                                                                     |
| sandbox / sandboxed / unsandboxed | o sandbox (masc.) / em sandbox / sem sandbox. Never "caixa de areia". (model decision: the one approved "caixa de areia", 7320472, is a literal calque; unapproved strings use "sandbox")                                                                                                                                  |
| code signing / notarization       | assinatura de código / notarização (model decision: thin evidence; Apple and Microsoft pt-BR terms)                                                                                                                                                                                                                        |
| native module / native addon      | módulo nativo / addon nativo (masc.)                                                                                                                                                                                                                                                                                       |
| wrapper / to wrap                 | wrapper (masc.) / encapsular (model decision: no evidence)                                                                                                                                                                                                                                                                 |
| callback (prose)                  | callback (masc., "o callback"); `callback` stays as a parameter name. Don't use "função de retorno de chamada".                                                                                                                                                                                                            |
| thread / thread-safe              | thread (fem., "a thread") / thread-safe (model decision: no evidence; established anglicism)                                                                                                                                                                                                                               |
| garbage collection                | coleta de lixo ("coletado pelo coletor de lixo") (model decision: no evidence; MDN pt-BR term)                                                                                                                                                                                                                             |
| support (verb)                    | oferecer suporte a, ter suporte a, ser compatível com; "sem suporte" for "unsupported". Avoid "suportar" ("suportados", "não suportado"). (model decision: 2 approved strings use "suportar", but in Portuguese it mainly means "to tolerate", and the Microsoft guide avoids it)                                          |
| breaking change(s)                | alteração(ões) significativa(s) (approved in forge-v6-release; the Microsoft pt-BR term). Never just "alterações".                                                                                                                                                                                                         |
| deprecated                        | descontinuado ("_Descontinuado_"; agree in prose: "a API descontinuada") (model decision: 0 approved; "descontinuado" appears in 33 of 39 unapproved strings, against "depreciado"/"obsoleto")                                                                                                                             |
| feature                           | recurso (plural "recursos"). "funcionalidade" only for "functionality".                                                                                                                                                                                                                                                    |
| release (noun) / to release       | versão (the act of releasing: "lançamento") / lançar                                                                                                                                                                                                                                                                       |
| stable / beta / alpha / nightly   | estável / beta / alfa / nightly (model decision: no evidence)                                                                                                                                                                                                                                                              |
| end-of-life / end of support      | fim da vida útil / fim do suporte (model decision: no evidence; Microsoft lifecycle terms)                                                                                                                                                                                                                                 |
| frameless window                  | janela sem moldura (model decision: no evidence)                                                                                                                                                                                                                                                                           |
| taskbar / system tray             | barra de tarefas / bandeja do sistema (`Tray` stays as code)                                                                                                                                                                                                                                                               |
| clipboard                         | área de transferência                                                                                                                                                                                                                                                                                                      |
| crash / hang                      | falhar, falha / travar ("se um site falhasse ou travasse")                                                                                                                                                                                                                                                                 |
| crash reporter                    | relatório de falhas (prose); `crashReporter` stays (model decision: no evidence)                                                                                                                                                                                                                                           |
| CLI switch / Chromium or V8 flag  | opção de linha de comando / flag (fem., "a flag") (model decision: no evidence)                                                                                                                                                                                                                                            |
| bug                               | bug (masc.)                                                                                                                                                                                                                                                                                                                |
| GitHub issue                      | issue (fem., "a issue"), "issue do GitHub" if ambiguous. Generic "issue/problem" in prose stays "problema". (model decision: no evidence; "problema" already covers generic problems in many strings, e.g. "problemas de incompatibilidade", so a GitHub item needs a distinct word, and Brazilian developers use "issue") |
| pull request, upstream, userland  | keep in English ("o pull request")                                                                                                                                                                                                                                                                                         |
| maintainer / contributor          | mantenedor(a) / contribuidor(a) (model decision: no evidence; GitHub pt-BR keeps "colaborador" for repo collaborators)                                                                                                                                                                                                     |
| app / application                 | aplicativo (approved majority 18 vs. 12 "aplicação"). Use one term throughout a page.                                                                                                                                                                                                                                      |
| desktop app / Electron app        | aplicativo desktop / aplicativo Electron (not "aplicativo de elétron", not "app de Electron")                                                                                                                                                                                                                              |
| cross-platform                    | multiplataforma, no hyphen and no plural ending: "aplicativos multiplataforma" (model decision: approved "multi-plataformas" breaks the 2009 spelling reform)                                                                                                                                                              |
| web contents / web page           | conteúdo web / página da web                                                                                                                                                                                                                                                                                               |
| browser / tab                     | navegador / aba                                                                                                                                                                                                                                                                                                            |
| Promise (prose)                   | Promise (fem., "uma Promise"); `Promise<T>` only as code. States: pendente, resolvida, rejeitada, cumprida (fulfilled), concluída (settled). (model decision: no approved evidence; MDN pt-BR keeps "Promise")                                                                                                             |
| event / listener / handler        | evento / listener (masc.) / manipulador ("manipulador do evento `ready`"). Keep `listener` and `handler` as code when they are parameter names.                                                                                                                                                                            |
| file / directory / folder         | arquivo / diretório / pasta                                                                                                                                                                                                                                                                                                |
| user / developer                  | usuário / desenvolvedor                                                                                                                                                                                                                                                                                                    |
| default (noun)                    | padrão ("o comportamento padrão", "por padrão")                                                                                                                                                                                                                                                                            |
| to enable / to disable            | habilitar / desabilitar for settings and options; "ativar / desativar" is acceptable in UI labels. Don't mix them in one page. (model decision: unapproved security.md mixes both)                                                                                                                                         |
| download                          | download (masc.) / baixar, fazer download                                                                                                                                                                                                                                                                                  |
| log(s)                            | log(s)                                                                                                                                                                                                                                                                                                                     |
| array / string / framework        | array (masc.) / string (fem. in prose) / framework (masc.)                                                                                                                                                                                                                                                                 |
| token / prompt (LLM)              | token / prompt (masc.)                                                                                                                                                                                                                                                                                                     |
| meetup, Tech Talk                 | keep in English                                                                                                                                                                                                                                                                                                            |
| showcase (tag label)              | vitrine (model decision: unapproved tags.yml uses it; natural pt-BR)                                                                                                                                                                                                                                                       |
| blog post (UI)                    | postagem (approved), not "post"                                                                                                                                                                                                                                                                                            |
| search (UI)                       | pesquisar / pesquisa (approved majority over "buscar"/"busca")                                                                                                                                                                                                                                                             |

Use the masculine article with product names in prose: "o Electron", "o Node.js", "o Chromium", "o npm" (approved: "o Electron" 8 times vs. 5 without an article, mostly at sentence start).

**Docs house style**

- Section headings:
  - Eventos, Eventos de instância
  - Métodos, Métodos de instância, Métodos estáticos
  - Propriedades, Propriedades de instância, Propriedades estáticas
  - Exemplo(s), Uso, Observações específicas da plataforma ("Platform notices" = "Avisos de plataforma")
- Patterns:
  - "Evento: 'ready'" (approved in every case). Copy the event name exactly as in the English.
  - "Classe: X" (model decision: 2 approved strings leave "Class:" in English, inconsistent with "Evento:" on the same pages)
  - "Processo: [Principal](…), [Renderizador](…), [Utilitário](…)" (model decision: no evidence; short labels matching the terminology table)
  - "Objeto X": structure headings ("Rectangle Object" → "Objeto Rectangle") and parameter lines ("`details` Object" → "Objeto `details`", approved in 4 strings). Other types (`string`, `boolean`, `Integer`, `Function`, `null`, `any[]`) are never translated or reordered.
  - "Retorna `T` - …" and "Retorna:"
  - "Emitido quando …" (approved), "Emitido antes de …"; "Disparado quando …" for "Fired when …"
  - "(opcional)" (approved)
  - "O padrão é X." (approved); "Desativado por padrão." for "Disabled by default."
- Method and event descriptions use the 3rd person present, not the imperative: "Try to close all windows." → "Tenta fechar todas as janelas."; "Clears the recent documents list." → "Limpa a lista de documentos recentes."
- Inline tags: `_Experimental_` (same word), `_Descontinuado_`.
- breaking-changes.md headings:
  - "Alterações significativas na API (X.0)"; with "Planned": "Alterações significativas planejadas na API (X.0)" (model decision: unapproved strings use "Alterações na API (X.0)", which drops "breaking")
  - "Removido: X", "Descontinuado: X", "Comportamento alterado: X", "API alterada: X", "Padrão alterado: X" (sentence case after the colon)
- Abbreviations and notes: "Observação:" for "Note:"; "por exemplo," for "e.g."; "ou seja," for "i.e." (approved). Don't write "e.g." or "i.e." in Portuguese text.
- Glossary entry headings: translate the term ("main process" → "processo principal") and keep the link targets (`#main-process`) as they are. (model decision: approved glossary headings left in English, unlike every other page)
- Default menu names in prose: Arquivo, Editar, Exibir, Janela, Ajuda. Keep them in English when quoting code.
- Code comments: translate into natural pt-BR imperatives: "// Substitua por" (not "Substituir com"), "// Descontinuado".

**Blog house style** (model decision for all: no approved release-post strings in the sample)

- "O Electron X foi lançado!"
- "Alterações na stack"; "Novos recursos e melhorias"; "O que vem por aí"; "[Novidades do 152](...)"
- "Adição de X."; "Correção de X."; "Remoção de X." Nouns avoid the gender-agreement errors of "Adicionado a API…".
- "Removido: X"; "Descontinuado: X" (same as docs)
- "Alterações significativas" (approved in forge-v6-release); "Fim do suporte para o Electron X.y.z"

**Website UI**

- Buttons and actions use the infinitive: "Copiar", "Fechar", "Editar esta página", "Ver todas as tags", "Ver mais" (not "Veja mais"), "Tentar novamente". "Leia mais" is established and can stay.
- Admonition titles: Observação, Dica, Informação, Aviso, Cuidado, Perigo. These are titles only. The `:::note`/`:::warning` markers themselves never change.
- Plural forms keep the `|` separator and every `{placeholder}`: `Uma postagem|{count} postagens`.

**Typography and register**

- Address the reader as "você" (68 uses, no "tu" or "vós"). Use "seu/sua", not "teu/tua". Where you can, drop the repeated "você" subject.
- Instructions use the "você" imperative (subjunctive form): "Instale", "Execute", "Verifique", "Crie". Never use the "tu" form ("Instala", "Cria"). Don't add "Por favor" to instructions (model decision: 2 approved strings do; the Microsoft guide drops it as unnecessary).
- Brazilian, not European, Portuguese. Fix any European forms you see:
  - arquivo (not ficheiro), tela (ecrã), registro (registo), usuário (utilizador), acessar (aceder), salvar (guardar), baixar (transferir), equipe (equipa), mouse (rato), pressionar (premir), site (sítio)
  - gerund for ongoing actions: "está sendo executado", "estou usando" (never "está a ser executado", "estou a usar")
  - "precisa configurar", not "precisa de configurar" (7037839)
  - post-2009 spelling: "ação", "atual", "direção", "objetivo" (not "acção", "actual"); "multiprocesso", "multiplataforma"
- Gerund headings are fine for tutorials ("Criando seu primeiro aplicativo", "Testando e depurando").
- Headings and UI labels use sentence case: "Página não encontrada", "Janelas modais", "Comunicação entre processos". Only the first word and proper nouns are capitalized. (model decision: approved strings mix both styles; sentence case is the majority and Microsoft pt-BR convention)
- Quotation marks: straight double quotes `"…"` as in the English. No «» or “”. Event names stay in straight single quotes ('ready'). Use the straight apostrophe, except inside `tags.yml` values (`’`).
- No space before `: ; ! ?`.
- Accepted anglicisms: app (only in UI labels if space is tight), framework, log, download, token, prompt, callback, listener, thread, sandbox, wrapper, flag, issue, pull request, upstream, userland, nightly, stack, array, string, shell, kernel, cache. Translate where Portuguese is standard: navegador, área de transferência, barra de tarefas, coleta de lixo, recurso, padrão, diretório.
- Accents are mandatory: "página" (not "pagina"), "secundárias", "privilégios". A missing accent is an error, not a style choice.

**Pitfalls** (seen in approved strings; don't copy them)

- Translated code spans or type names: "<code>exigir</code>" for `require` (7051247), "<code>de conteúdo</code>" (7051261), "<code>scripts do preload</code>" (7598326), "`listener` Função" (7037869), "(Padrão: <code>falso</code>)" (7592490). Everything inside `<code>`, and every type name, stays byte-identical.
- Wrong event name copied from the line above: "Event: 'page-favicon-updated'" → "Evento: 'page-title-updated'" (7030959). Copy identifiers from the source string itself.
- Translated admonition marker: ":::warning" → ":::aviso" (7320496). Markers never change.
- "processo de processador" for "renderer process" (7042875, 7042897, 7042963). Use "processo de renderização".
- Product name translated or mangled: "aplicativos de elétron" (7042985), "Apps de Electron … processo de renderer" (7552421). Use "aplicativos Electron".
- Missing accents and typos: "pagina" (7041241), "secundarias" (7033927), "estive" for "estiver" (7033913), "Crier" (7033841), "visibilidadade" (7514150).
- Agreement errors: "Módulos do Processo Principais" (7025437) should be "Módulos do processo principal".
- Parameter name and type swapped: "<code>url</code> string" → "string <code>url</code>" (7251023). Keep the `name Type` order.
- European "precisar de + infinitive": "você precisa de configurar" (7037839).
- English left in headings or terms that have a house-style Portuguese form: "Class: WebContents" (7571427), glossary headings "main process"/"renderer process" (7042877), "Janelas parent e child" (7033891). Use "janela pai / janela filha".
- **Published "Usage" heading**: "Usando" (gerund); use "Uso".

[crowdin]: https://crowdin.com/project/electron
[electron/electron]: https://github.com/electron/electron/tree/main/docs
