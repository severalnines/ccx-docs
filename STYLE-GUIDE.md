# CCX documentation style guide

This guide covers how to write and format pages in this repository. It applies to the User Guide (`docs/user/`) and the Admin Guide (`docs/admin/`). [CONTRIBUTING.md](CONTRIBUTING.md) covers the Markdown rules that keep the Docusaurus and MkDocs builds compatible. Follow both.

The same Markdown files are published in three places:

- the Docusaurus site at <https://severalnines.github.io/ccx-docs/>
- the MkDocs site at <https://docs.severalnines.com/ccx/>
- partner documentation that reuses the User Guide, for example <https://docs.elastx.cloud/docs/dbaas/>

Write every page so that it works in all three. Do not link to a Severalnines-only resource from the User Guide unless partners can also use it, and do not rename or move a file without a good reason: the file path is the page URL on every site.

## Page types

Every page is one of three types. Decide which one you are writing before you start.

| Type | Folder | Purpose | Shape |
|---|---|---|---|
| How-to | `docs/user/Howto/` | Get one task done | Prerequisites, then numbered steps |
| Reference | `docs/user/Reference/` | Look up facts | Tables and short definitions |
| Overview | `Index.md`, `Products/*/overview.md` | Explain what something is and when to use it | Short sections, links to the how-tos |

### How-to template

```markdown
# <Verb> <object>

One or two sentences: what the task does and when you need it.

## Prerequisites

- A datastore in the **Available** state.
- <Any role, firewall rule, tool or version the reader needs.>

## <Verb> <object>

1. Open the datastore and go to the **Nodes** tab.
2. Click **Nodes Configurations**, then **Scale Nodes**.
3. <One action per step. Name the exact UI label in bold.>
4. Click **Save**.

<What happens next, and how the reader can tell that it worked.>

## Limitations

- <Only if there are any.>

## Related

- [<Page title>](<relative-link>.md)
```

Rules for how-tos:

- Every how-to has a **Prerequisites** section, even if it has only one item.
- Write the steps as a numbered list, one action per step. Do not hide steps in a paragraph.
- End with the visible result: a status, a new row in a table, an event in **Events & Logs**.
- If the task differs per database, write one shared procedure and a short section per database for the differences. Do not copy the whole procedure for each database.

## Product and UI names

Use the names exactly as the CCX UI shows them.

| Use | Do not use |
|---|---|
| MariaDB | MariaDb, Mariadb |
| MySQL | Mysql |
| PostgreSQL (Postgres is fine in running text after the first mention) | Postgresql, PG |
| Valkey | Redis (for current datastores) |
| Microsoft SQL Server on first mention, then SQL Server | MSSQL Server, MS SQLServer, SQLServer |
| datastore | data store, cluster (for a CCX datastore) |
| primary, replica | master, slave, writer, reader (except when quoting a database's own command or output) |
| Multi-Primary, Primary / Replicas, Streaming Replication, Sentinel, Always On | spelling variants of these configuration names |
| trusted source | whitelist, allow-list entry |
| parameter group | config template, configuration management |
| OAuth2 | Oauth2, OAUTH2 |

The console shows some configuration names from the CCX installation's configuration, and these differ from the names in the docs: **Master / Replicas** for Primary / Replicas, **Multi-Master** for Multi-Primary, and **Always On (async commit mode)** for Always On. Use the docs names, and on the first mention on each page add the console name, for example "Primary / Replicas (shown as **Master / Replicas** in the console)". This is the one exception to the rule that names match the UI exactly.

Redis was the earlier in-memory offering. It is no longer offered for new datastores. The pages under `Products/Redis/` stay for existing users. Mark them as legacy, and write about Valkey everywhere else.

### UI elements

- Put UI labels in bold, spelled and capitalized exactly as on screen: **Create datastore**, **Nodes Configurations**, **Scale Nodes**.
- Name tabs as "the **Backups** tab". Describe a path through the UI with "go to the **Settings** tab, then **DB Parameters**". Do not use `>` arrows in running text.
- Name a button by its label only: "click **Save**", not "click the Save button".
- Do not document UI typos. Report them to the UI team instead.

## Writing style

- Write in US English, in the second person ("you"), present tense and active voice.
- Keep sentences short. One idea per sentence.
- Lead with what the reader needs. Leave out marketing, praise and closing summaries ("In conclusion, ...").
- Say what the product does, not what it "allows" or "enables": "CCX takes a full backup every day", not "CCX allows daily backups".
- Version notes: write "Available from CCX 1.53." on its own line, under the heading it applies to. Do not write "v.1.53" or "introduced in v1.53".
- Do not hard-code the list of supported database versions anywhere except [Supported databases](docs/user/Reference/Supported-Databases.md). Link to it instead.

## Headings

- Use exactly one H1 (`#`), the page title, on the first line. CONTRIBUTING.md explains why.
- Use sentence case for every heading: "Create a trusted source", not "Create A Trusted Source".
- Do not end headings with a colon or a period.
- Do not skip levels: an `###` comes after an `##`.

## Admonitions

Use the Docusaurus admonition syntax, in lowercase, with blank lines around the content:

```markdown
:::warning

Network type cannot be changed after deployment.

:::
```

| Type | Use for |
|---|---|
| `:::note` | Extra information that is useful but not required |
| `:::tip` | A better or faster way to do something |
| `:::info` | Background or context |
| `:::warning` | Something that can cause downtime or unexpected results |
| `:::danger` | Something that can cause data loss or break the datastore |

Do not write "Warning!", "Important!" or "> **Note:**" as plain text. Use an admonition.

## Code and commands

- Put every command, query and configuration example in a fenced code block with a language: `bash`, `sql`, `hcl`, `yaml`, `json`, `text`.
- Show command output in a separate block from the command, with the `text` language.
- Write placeholders in upper case in angle brackets: `<DATASTORE_HOST>`, `<ADMIN_PASSWORD>`. Explain each placeholder after the block if it is not obvious.
- Test every command before you publish it. Copy and paste it, the way a reader will.
- Never publish real hostnames, IP addresses, passwords, tokens or customer names. Use these instead:

| Kind | Example |
|---|---|
| IPv4 address | `203.0.113.10` (RFC 5737) |
| IPv6 address | `2001:db8::10` (RFC 3849) |
| Domain | `ccx.example.com` (RFC 2606) |
| Trusted source CIDR | `203.0.113.0/24` |

## Links

- Link with a relative path to the `.md` file: `[Firewall](../Howto/Firewall.md)`. Do not use absolute paths or folder paths. CONTRIBUTING.md explains why.
- Use the page title, or a description of the target, as the link text. Do not write "click here" or "see [here]".
- Link to the matching how-to the first time a page mentions a task.
- `onBrokenLinks` is set to `warn`, so the build does not fail on a broken link. Read the build output for `Broken link` warnings before you open a pull request.

## Images

- Store User Guide images in `docs/user/images/`, Admin Guide images in `docs/admin/images/`.
- Name files in lowercase with hyphens or underscores, without spaces: `scale-nodes-dialog.png`.
- Write alt text that describes the screen: `![Scale Nodes dialog with the node slider](../images/scale-nodes-dialog.png)`. Do not use alt text such as "img" or "sd".
- Crop to the part of the screen you are describing. Hide personal data, IP addresses and real datastore IDs.
- Use a screenshot only if it helps the reader find something. The text must make sense without it.
- Delete an image when you remove the last page that uses it.

## Navigation

The sidebar is defined twice. Update both in the same pull request:

- `sidebars.ts` for the Docusaurus site
- the `nav:` section of `mkdocs.yml` for the MkDocs site

Order the User Guide how-tos in the order a new user needs them: deploy, connect, secure, operate, scale, back up and restore, upgrade, automate.

## Before you open a pull request

1. Run `yarn build`. Check that no `Broken link` warning points to a page you changed.
2. If you added, removed or renamed a page, check that `sidebars.ts` and `mkdocs.yml` list the same pages.
3. Read the rendered page with `yarn start`: tables, lists, admonitions and images.
4. Check UI labels and steps against a running CCX, not against an older page or screenshot.
