import { mkdirSync, writeFileSync } from "node:fs"
import { icons } from "@iconify-json/devicon"

// Only bundle developer tools used by the dashboard picker.
const categories = {
  Web: "React|Next.js|Vue.js|Angular|Svelte|Tailwind CSS|Bootstrap|Vite|HTML5|CSS3|JavaScript|TypeScript|Nuxt.js|Astro|Sass|Redux|React Router|Material UI|Three.js|Framer Motion|jQuery|WordPress|Webpack|Babel|Alpine.js|Angular Material|Ant Design|Backbone.js|Chakra UI|Chart.js|D3.js|Eleventy|Ember|Gatsby|HTMX|Hugo|Inertia.js|Jekyll|Lodash|MobX|Motion|PostCSS|Pug|Quasar|Qwik|React Bootstrap|Remix|Rollup|RxJS|Solid.js|Storybook|Styled Components|Stylus|Swiper|TanStack|Vuetify|WebGL|WebGPU|Zustand",
  Backend:
    "Node.js|Express|NestJS|Laravel|Spring Boot|FastAPI|Flask|Apollo GraphQL|Socket.IO|Prisma|Supabase|Firebase|PostgreSQL|MySQL|MongoDB|Redis|SQLite|MariaDB|SQL Server|Elasticsearch|RabbitMQ|Nginx|Bun|Deno.js|AdonisJS|Apache|Blazor|CakePHP|Composer|Django REST|Doctrine|Drupal|Entity Framework Core|Fastify|Fiber|Hibernate|Jinja|Knex.js|Ktor|Livewire|Mongoose|Nodemon|NuGet|OpenAPI|Phoenix|Sequelize|Spring|Swagger|Symfony|tRPC|TypeORM|Yii",
  Languages:
    "Python|PHP|Java|Go|C|C++|C#|Ruby|Rust|Dart|Swift|Kotlin|Lua|Luau|R|Bash|PowerShell|Scala|Haskell|Clojure|CoffeeScript|Fortran|Delphi|Elixir|Elm|Erlang|F#|Groovy|Julia|LaTeX|MATLAB|Markdown|Nim|OCaml|Perl|Prolog|Racket|Solidity|Visual Basic|Zig|Zsh",
  "Mobile & games":
    "Flutter|React Native|Android|Android Studio|Expo|Ionic|Unity|Unreal Engine|Godot|Blender|Babylon.js|Bevy Engine|Capacitor|Cordova|Jetpack Compose|LibGDX|LÖVE|MonoGame|PixiJS|Pygame|Qt|React Navigation|RenPy|Tauri|Vulkan|Xamarin|Xcode|Electron",
  "AI & Data":
    "TensorFlow|PyTorch|Hugging Face|Claude|Gemini|DeepSeek|Ollama|GitHub Copilot|Jupyter|Pandas|NumPy|Keras|OpenCV|Matplotlib|Scikit-learn|Anaconda|Apache Airflow|Apache Spark|Claude Code|Codex|Cohere|Cursor|Databricks|dbt|Google Colab|Groq|Hadoop|JAX|Kaggle|NetworkX|Plotly|Power BI|Qwen|RStudio|Seaborn|spaCy|xAI",
  Infrastructure:
    "Apache Kafka|Bazel|CMake|Consul|Dapr|Envoy|FluxCD|Gradle|Harbor|Helm|Istio|K3s|KubeFlow|Maven|NATS|OpenShift|OpenTelemetry|Packer|Pulumi|Rancher|Red Hat|Traefik Proxy|Vagrant",
  "Developer tools":
    "Codeberg|Codewars|Dependabot|Discord.js|Excalidraw|FileZilla|GCC|Gitea|GitBook|Gitpod|Google App Script|Hoppscotch|LeetCode|LLVM|n8n|Nano|ngrok|Node RED|Obsidian|Poetry|Puppeteer|PyPI|Replit|Sourcetree|StackBlitz|Stylelint|Trello|V8|XAMPP",
  Databases:
    "Appwrite|Azure SQL Database|Cassandra|ClickHouse|CouchDB|DBeaver|Drizzle|DuckDB|DynamoDB|InfluxDB|Neo4j|Neon|Oracle|phpMyAdmin|PocketBase|PostGIS|Realm|SQLAlchemy|SurrealDB",
  "Editors & testing":
    "Atom|Biome|Bruno|CLion|CodePen|Cypress.io|DataGrip|Eclipse|Emacs|GoLand|Insomnia|IntelliJ|Jasmine|Jira|JUnit|K6|Mocha|Neovim|Notion|PhpStorm|PyCharm|Pytest|Rider|Selenium|Sublime Text|TestRail|Testing Library|Visual Studio|WebStorm|Zed",
  "Web extensions":
    "A-Frame|AngularJS|Bower|Chrome|Core JS|CSS|DataTables|Element Plus|EmailJS|Firefox|Foundation|Framework7|Grunt|Handlebars|Jamstack|KrakenJS|Materialize CSS|Meteor|Mithril|NgRx|Nx|Opera|P5.js|PrimeNG|Safari|Semantic UI|StencilJS|Stimulus|SVG|SVGO|Turborepo|VeeValidate|Vue Storefront|Waku|Wasm|Web3.js|Webflow",
  "Application servers":
    "Akka|Aspire|Cake|.NET Core|Dropwizard|Ecto|FeathersJS|FilamentPHP|FrankenPHP|Goravel|Grails|gRPC|JHipster|JWT|Laminas|Laravel Jetstream|LiveKit|Lumen|Micronaut|Moleculer|NHibernate|OAuth|Passport|Phalcon|PM2|Quarkus|Reflex|Thymeleaf|Tomcat|Typer|uWSGI|Vaadin|Vapor|Vert.x|Web2py|Zend",
  "Data platforms":
    "Adminer|Aerospike|Algolia|Apache Flink|Apache Ignite|Azure Data Factory|Cosmos DB|Couchbase|DbVisualizer|FaunaDB|Firebird|Fivetran|Flyway|Informatica|Liquibase|Memcached|Metabase|Minitab|Mongock|MySQL Workbench|PLSQL|RavenDB|RocksDB|RQLite|SpiceDB|SPSS|SQL Developer|Streamlit|TigerBeetle|Vitess|Xarray|YugabyteDB",
  "OS & networking":
    "AArch64|AlmaLinux|Artix Linux|CachyOS|Dovecot|Fish|Gentoo|GNOME|GNU|HAProxy|Hyper-V|Hyprland|KDE Neon|MS-DOS|NixOS|Oh My Zsh|OpenSUSE|OPNsense|pfSense|PuTTY|Rocky Linux|Starship|systemd|Talos|Tmux|Unix|Unraid|vSphere|YunoHost|ZeroMQ",
  "Cloud & monitoring":
    "Apify|Azure Logic Apps|Backstage|Bamboo|Beats|Better Stack|Ceph|Checkmk|cPanel|Dynatrace|Gardener|Google Analytics|Grafana Loki|Harvester|Icinga|Jaeger Tracing|Keycloak|NetBox|New Relic|Nomad|Okta|OpenTofu|Plausible|Scaleway|Scalingo|Statuspage|TeamCity|Teleport|Temporal|Terramate|Travis|Twilio",
  "More languages":
    "ANTLR|Apex|APL|AWK|Ballerina|Cairo|Carbon|Ceylon|ClojureScript|COBOL|Crystal|Embedded C|Gleam|Haxe|Idris|JSON|Jule|NASM|Odin|Pony|PureScript|Rexx|SystemVerilog|TeX|TinyGo|TOML|Typst|Vala|Verilog|Vlang|Vyper|Wolfram|XML|YAML",
  "IDEs & QA":
    "AI Assistant|Antigravity|BrowserStack|Chocolatey|DataSpell|Forgejo|Gatling|Ghidra|Helix|JetBrains|Junie|Karate Labs|Karma|Kate|Mercurial|Mise|MSBuild|NetBeans|Pest PHP|Protractor|Qodana|Qodo|QTest|RAD Studio|RSpec|RubyMine|SonarQube|Spyder|Subversion|TortoiseGit|uv|VSCodium|WakaTime|YouTrack",
  "Graphics & hardware":
    "After Effects|Ansys|Canva|Gazebo|GIMP|GNU Radio|GStreamer|Home Assistant|Illustrator|Inkscape|JUCE|Kdenlive|LabVIEW|Maya|OpenAL|OpenCL|OpenGL|Photon Engine|Photoshop|Premiere Pro|Processing|Qiskit|ROS|SDL|SFML|Sketch|Source Engine|ThreeDS Max|Visual Paradigm|XD",
  "CMS & services":
    "Confluence|Contao|Dialogflow|Ghost|GLPI|IFTTT|Linear|Magento|Mapbox|Mattermost|Microsoft Graph|MODX|Moodle|Payload CMS|PrestaShop|ProcessWire|Read the Docs|Salesforce|Sanity|ServiceNow|Shopware|Slack|Stack Overflow|Statamic|Sulu|TYPO3|WooCommerce",
  "Tools & cloud":
    "Git|GitHub|GitLab|Docker|Kubernetes|VS Code|Postman|Figma|Vercel|Netlify|AWS|Google Cloud|Azure|Cloudflare|Linux|Ubuntu|Debian|Windows 11|Arduino|Raspberry Pi|npm|Yarn|pnpm|GitHub Actions|Jenkins|Terraform|Grafana|Playwright|Vitest|ESLint|SSH|MikroTik|Wireshark|Ansible|Arch Linux|Argo CD|Azure DevOps|Bitbucket|CentOS|Cloudflare Workers|Cloud Run|Datadog|DigitalOcean|Fedora|FreeBSD|GitHub Codespaces|GitKraken|Heroku|Homebrew|Kali Linux|Kibana|Logstash|Linux Mint|OpenStack|Podman|Portainer|Prometheus|Proxmox|Railway|Render|Sentry|Vault|Vim|WireGuard",
}

const aliases = {
  ".NET Core": "dotnetcore",
  "F#": "fsharp",
  LÖVE: "love2d",
  Vite: "vitejs",
  "C++": "cplusplus",
  "C#": "csharp",
  AWS: "amazonwebservices",
  "SQL Server": "microsoftsqlserver",
}
const dark = new Set([
  "nextjs",
  "github",
  "express",
  "flask",
  "vercel",
  "bash",
  "unity",
  "unrealengine",
  "ssh",
  "threejs",
  "socketio",
  "denojs",
  "prisma",
  "ollama",
  "pandas",
  "githubcopilot",
  "luau",
  "grafana",
  "rust",
  "linux",
])

function buildIcon(name, category) {
  const id = aliases[name] || name.toLowerCase().replace(/[^a-z0-9]/g, "")
  const icon = icons.icons[id]
  if (!icon) throw new Error("Unknown Devicon: " + id)
  const { body, width = icons.width, height = icons.height } = icon
  const pad = dark.has(id) ? 12 : 0
  const box = [-pad, -pad, width + 2 * pad, height + 2 * pad].join(" ")
  const bg = pad ? `<rect x="-12" y="-12" width="${width + 24}" height="${height + 24}" rx="24" fill="#f1fcf7"/>` : ""
  return {
    name,
    category,
    id,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${bg}${body}</svg>`,
  }
}

// Regenerate with node scripts/techIcons.js after changing the selection.
const entries = Object.entries(categories).flatMap(([group, names]) =>
  names.split("|").map((name) => buildIcon(name, group)),
)
const folder = new URL("../src/assets/icons/", import.meta.url)
mkdirSync(folder, { recursive: true })
const catalog = []
for (let start = 0; start < entries.length; start += 36) {
  const batch = start / 36
  const sheet = {}
  for (const { svg, ...item } of entries.slice(start, start + 36)) {
    catalog.push({ ...item, batch })
    sheet[item.id] = svg
  }
  writeFileSync(new URL(batch + ".json", folder), JSON.stringify(sheet))
}
writeFileSync(new URL("../src/assets/tech-icons.json", import.meta.url), JSON.stringify(catalog))
