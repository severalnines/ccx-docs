# Introduction

CCX is a managed database service. You choose a database, a configuration, a cloud and an instance size, and CCX deploys the datastore on virtual machines in that cloud. CCX then runs it for you: it monitors the nodes, takes backups, applies updates and repairs failed nodes. You manage users, databases, firewall rules, scaling and database parameters from the CCX UI, or automate them with Terraform and AI assistants.

See [Managed service](Managed-Service.md) for what CCX does for you and what stays your responsibility.

## Supported databases

You can deploy these databases:

- MariaDB
- MySQL
- PostgreSQL
- Valkey
- Microsoft SQL Server

The available versions depend on your CCX provider. See [Supported databases](Reference/Supported-Databases.md).

Redis is a legacy offering. CCX no longer deploys new Redis datastores, and some CCX versions show existing ones under the name Cache 22. Use Valkey for new in-memory datastores.

## Configurations

Each database offers one or more configurations. You choose the configuration when you deploy the datastore.

| Database | Configurations |
|---|---|
| MariaDB, MySQL | Primary / Replicas (shown as Master / Replicas in the console), Multi-Primary (Galera, shown as Multi-Master in the console) |
| PostgreSQL | Streaming Replication |
| Valkey | Sentinel |
| Microsoft SQL Server | Always On (one primary and one secondary, shown as Always On (async commit mode) in the console), Single server |

A configuration with replicas keeps a copy of the data on more than one node. If the primary fails, CCX promotes a replica to be the new primary (failover). A single-node datastore has no failover.

## Deploy a datastore

The **Create datastore** wizard takes you through the database, the configuration, the cloud and region, the instance size and storage, and the network. See [Deploy a datastore](Howto/Deploy-a-Datastore.md).

To start from the data of another datastore, see [Create a datastore from a backup](Howto/Create-Datastore-From-Backup.md), or copy the data with the database's own tools. See [Export data or copy it to another datastore](Howto/Export-Data.md).

## Users and databases

Each datastore starts with the admin user `ccxadmin`. On the **Users** tab you create more database users and see how to connect with them. See [Manage database users](Howto/Database-User-management.md).

On MariaDB, MySQL, PostgreSQL and Microsoft SQL Server, you create and drop databases on the **Databases** tab. See [Manage databases](Howto/Database-Db-management.md).

## Network access

A datastore accepts connections only from trusted sources: the IP addresses and CIDR ranges you add on the **Firewall** tab. Add the address of every application host and client before you connect. See [Manage trusted sources](Howto/Firewall.md).

## Monitoring, events and logs

- The **Monitoring** tab shows system and database charts for each node.
- The **Query stats** tab shows connections and top queries. It is not available for Valkey.
- The **Events & Logs** tab lists the jobs that ran on the datastore, the database log files and the audit log. See [View events and the audit log](Howto/Event-viewer.md) and [View database logs](Howto/Logs-Viewer.md).

To scrape the metrics of a datastore into your own Prometheus, see [Scrape datastore metrics with Prometheus](Howto/TLS-for-Metrics.md).

## Scaling and node management

You can add and remove nodes, change the instance size and increase the storage of a datastore. CCX can also increase the storage automatically when the disk fills up. See [Scale a datastore](Howto/Scale-a-Datastore.md).

On the **Nodes** tab you can also [promote a replica](Howto/Promote-a-replica.md) to primary and [reboot a node](Howto/Reboot-a-node.md).

## Backup and restore

CCX backs up every datastore on a schedule and stores the backups in object storage. You set how many days CCX keeps them, and you can restore a backup on the same datastore or into a new one. On MariaDB, MySQL, PostgreSQL and Microsoft SQL Server you can restore to a point in time. See [Back up and restore a datastore](Howto/Restore-backup.md).

## Settings and database parameters

On the **Settings** tab you rename the datastore, set the maintenance window, turn on automatic storage scaling and choose who receives notifications. See [Change datastore settings](Howto/Datastore-settings.md).

To change database parameters, create a parameter group and assign it to the datastore. See [Parameter groups](Howto/Parameter-group.md).

## Automation

- The [Terraform provider](Howto/Terraform-provider.md) creates and changes datastores, firewall rules and parameter groups as code.
- The [MCP server for AI assistants](Technical/MCP.md) lets AI assistants such as Claude Code, Claude Desktop and Cursor list, create, scale and monitor your datastores with your own CCX credentials.
- Both use the CCX API with OAuth2 credentials. See [API](Technical/API.md).

## Feature matrix

The operational features differ per database and configuration:

| Feature | MariaDB | MySQL | PostgreSQL | Valkey | SQL Server<br/>(Single server) | SQL Server<br/>(Always On) |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Scale nodes | Yes | Yes | Yes | Yes | No | No |
| Scale storage | Yes | Yes | Yes | No | Yes | Yes |
| Upgrade | Yes | Yes | Yes | Yes | No | Yes |
| Promote replica | Yes | Yes | Yes | Yes | No | Yes |
| Parameter groups | Yes | Yes | Yes | Yes | No | No |
| Backup to object storage | Yes | Yes | Yes | Yes | Yes | Yes |
| Restore | Yes | Yes | Yes | Yes | Yes | Yes |
| Point-in-time recovery | Yes | Yes | Yes | No | Yes&Dagger; | Yes&Dagger; |
| User management&dagger; | Yes | Yes | Yes | Yes | Yes | Yes |
| Create databases | Yes | Yes | Yes | No | Yes | Yes |
| Query monitoring | Yes | Yes | Yes | No | Yes | Yes |
| Database growth | Yes | Yes | Yes | No | Yes | Yes |

&dagger; The user management features depend on the database. See the user management pages of each database for its limitations.

&Dagger; SQL Server restores to a restore point: a full, differential or log backup. Log backups run every 15 minutes by default. See [SQL Server backup and restore](Reference/Products/MSSQLServer/backup-restore.md).

Valkey keeps its data in memory. Its storage size is fixed at twice the RAM and cannot be scaled. See [Valkey configuration](Reference/Products/Valkey/configuration.md).
