# Upgrades and lifecycle management

CCX keeps your datastores updated with security patches for the operating system and the database software. When an update is available, the **Maintenance** section of the **Settings** tab shows it. You can apply it at once, or let CCX apply it in the maintenance window.

These updates stay within the same major version of the database. To move to a new major version, see [Upgrade to a new major version](#upgrade-to-a-new-major-version).

## Prerequisites

- A datastore in the **Available** state.

## How CCX applies an update

CCX uses a roll-forward upgrade. It replaces nodes instead of updating them in place:

1. CCX selects the oldest replica, or the primary if there is no replica.
2. CCX adds a new node with the same specification, and the new node joins the datastore.
3. CCX removes the old node.
4. CCX repeats steps 1 to 3 until every replica is updated. In a Multi-Primary configuration (shown as **Multi-Master** in the console), it repeats them for every primary.
5. In a Primary / Replicas (shown as **Master / Replicas** in the console), Streaming Replication or Sentinel configuration, CCX updates the primary last. It adds a new node, promotes it to primary, and removes the old primary.

:::note

In a configuration with a primary and replicas, an update moves the primary role to a new node. Open connections to the old primary are closed, so applications must reconnect.

:::

A Microsoft SQL Server datastore in the Single server configuration cannot be upgraded this way, because it has only one node.

CCX sends an email to the notification recipients when it upgrades the datastore. See [Notifications](../Reference/Notifications.md).

## Check for updates

1. Open the datastore and go to the **Settings** tab, then **General**.
2. Look at the **Maintenance** section:
    - **Your system is up to date** means there is no pending update.
    - **Upgrades available** means there is a pending update.

![Maintenance section with a pending upgrade](../images/upgrade.png)

## Upgrade now

1. Go to the **Settings** tab, then **General**.
2. Under **Maintenance**, click **Upgrade now**.

The upgrade starts at once. Follow the progress on the **Events & Logs** tab.

## Schedule an upgrade

1. Go to the **Settings** tab, then **General**.
2. Under **Maintenance**, select the **Day of the week**.
3. Select the **Starting time**. The time is in UTC.

CCX starts the upgrade at the next occurrence of that day and time.

## Upgrade to a new major version

CCX does not upgrade the major version of a datastore in place. To move to a new major version:

1. [Deploy a datastore](Deploy-a-Datastore.md) with the new major version.
2. Copy the data with a logical dump, for example with `mysqldump` or `pg_dump`. See [Export data or copy it to another datastore](Export-Data.md).
3. Test your application against the new datastore.
4. Point your application to the new datastore.
5. Delete the old datastore when you no longer need it.

:::tip

To test the upgrade without touching production, make a copy of the datastore first with [Create a datastore from a backup](Create-Datastore-From-Backup.md), and dump from the copy.

:::

See [Supported databases](../Reference/Supported-Databases.md) for the versions you can deploy.

## Related

- [Datastore settings](Datastore-settings.md)
- [Export data or copy it to another datastore](Export-Data.md)
