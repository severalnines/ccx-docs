# Supported databases

This page lists the database versions CCX can deploy and the configurations each one supports. Your CCX provider chooses which of these versions to offer, so the deploy wizard can show fewer versions than this list.

The **Upstream end of life** column shows when the database vendor stops releasing fixes for that version. Plan an upgrade before that date. [Upgrades and lifecycle management](../Howto/Upgrade-Lifecycle-mgmt.md) describes the options.

| Database | Configuration | Version | Upstream end of life |
| --- | --- | --- | --- |
| MariaDB | Primary / Replicas, Multi-Primary (MariaDB Cluster)&ast; | 10.11 | 16 Feb 2028 |
| | | 11.4 | 29 May 2029 |
| | | 11.8 | 4 Jun 2028 |
| MySQL | Primary / Replicas, Multi-Primary (Percona XtraDB Cluster)&ast; | 8.0 | 30 Apr 2026 (reached) |
| | | 8.4 | Apr 2032 |
| PostgreSQL | Streaming Replication | 15 | 11 Nov 2027 |
| | | 16 | 9 Nov 2028 |
| | | 17 | 8 Nov 2029 |
| | | 18 | 14 Nov 2030 |
| Valkey | Sentinel | 8 | See the [Valkey release policy](https://valkey.io/topics/releases/) |
| Microsoft SQL Server for Linux | Always On (async commit mode), Single server | 2022 | 11 Jan 2033 |
| | | 2025 | 6 Jan 2036 |

&ast; The console shows Primary / Replicas as **Master / Replicas** and Multi-Primary as **Multi-Master**.

:::warning

MySQL 8.0 no longer receives fixes from Oracle. Move MySQL 8.0 datastores to MySQL 8.4. [Export data or copy it to another datastore](../Howto/Export-Data.md) describes how to copy the data to a new datastore.

:::

## Configurations

| Configuration | Databases | Description |
| --- | --- | --- |
| Primary / Replicas (console: **Master / Replicas**) | MariaDB, MySQL | Semi-synchronous replication that falls back to asynchronous after 10 seconds. One primary accepts writes. Replicas are read-only and take over if the primary fails. Recommended for most workloads. |
| Multi-Primary (console: **Multi-Master**) | MariaDB, MySQL | Synchronous replication with Galera. Every node accepts reads and writes. Every table needs a primary key. Use an odd number of nodes. |
| Streaming Replication | PostgreSQL | One primary and read-only replicas that use PostgreSQL streaming replication. |
| Sentinel | Valkey | One primary and replicas. Valkey Sentinel monitors the nodes and promotes a replica if the primary fails. |
| Always On (async commit mode) | Microsoft SQL Server | One primary and one secondary in an availability group. Uses a Standard edition license by default. |
| Single server | Microsoft SQL Server | One standalone server. You cannot add nodes to it. |

## Legacy databases

Redis is no longer offered for new datastores. Existing Redis datastores are described in the [Redis](Products/Redis/backup.md) pages. Use Valkey for new datastores.
