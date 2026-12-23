# Reboot a node

Available from CCX 1.51.

Rebooting restarts one node of a datastore. Reboot a node when:

- a parameter change in the [parameter group](Parameter-group.md) takes effect only after a restart.
- the node has performance problems that a restart can clear.

## Prerequisites

- A datastore in the **Available** state.
- No running job on the datastore, such as a backup or a scaling job. Check the **Events & Logs** tab.

## Reboot a node

1. Open the datastore and go to the **Nodes** tab.
2. In the row of the node, click **⋯**, then **Reboot**.

    ![Node action menu with Promote Replica and Reboot](../images/reboot.png)

3. Read the warning and click **OK**.

The node restarts. Follow the progress on the **Events & Logs** tab. When the node status is back to **Running** on the **Nodes** tab, the reboot is complete.

:::warning

The node does not accept connections while it restarts. If you reboot the primary, applications cannot write until the primary is back. Reboot replicas one at a time, so that the other nodes keep serving reads.

:::

:::note

On Valkey, if a reboot of the primary takes more than 30 seconds, Sentinel can fail over to a replica. The rebooted node then comes back as a replica.

:::

## Related

- [Parameter groups](Parameter-group.md)
- [Promote a replica](Promote-a-replica.md)
