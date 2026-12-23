# Promote a replica

Promoting a replica makes it the new primary of the datastore. The old primary becomes a replica of the new primary. Promote a replica, for example, when you [scale up or down](Scale-a-Datastore.md#scale-up-or-down) and want the primary on the new instance size.

## Prerequisites

- A datastore in the **Available** state, with at least one replica. This applies to these configurations:
    - **Primary / Replicas** (MySQL and MariaDB, shown as **Master / Replicas** in the console)
    - **Streaming Replication** (PostgreSQL)
    - **Sentinel** (Valkey)
- Your application can handle a short pause in writes.

## Promote a replica

1. Open the datastore and go to the **Nodes** tab.
2. In the row of the replica you want to promote, click **⋯**, then **Promote Replica**.

    ![Nodes tab with the Promote Replica action on a replica](../images/promote.png)

3. Read the warning and click **OK**.

    ![Warning dialog before the promotion](../images/promote_confirm.png)

During the promotion, CCX drains the current primary: it blocks new writes and lets outstanding writes complete. Then it promotes the replica.

When the job finishes, the **Role / Permissions** column shows **Primary / Read-write** for the promoted node and **Replica / Read-only** for the old primary. The job is listed on the **Events & Logs** tab.

## Related

- [Scale a datastore](Scale-a-Datastore.md)
- [Reboot a node](Reboot-a-node.md)
