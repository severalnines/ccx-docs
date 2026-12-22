# Datastore statuses

The **Status** column of the datastore list, and the **General information** panel on the **Overview** tab, show the last known status of each datastore. While a datastore is deploying, the list also shows the progress in percent, for example **Deploying... 43%**.

| Status | Meaning | What to do |
| --- | --- | --- |
| Deploying | CCX is creating the nodes and configuring the database in the cloud and region you selected. | Nothing. A small datastore usually takes a few minutes. |
| Available | The datastore is running and CCX reports no issues. | Nothing. |
| Unreachable | The datastore may still be running, but CCX cannot reach one or more of its nodes. | Check that your application can connect. If the status does not clear, contact support with the datastore ID. |
| Maintenance | CCX is applying updates in the maintenance window set on the **Settings** tab. | Nothing. Expect a short interruption while a node restarts or fails over. |
| Deleting | CCX is deleting the datastore after a delete request. | Nothing, unless you did not request the deletion or the status has not changed for more than 2 hours. Then contact support. |
| Deleted | The datastore and its nodes are deleted. | Nothing. |
| Failed | A job on the datastore failed, for example because of a hardware or software fault. | Check the **Events & Logs** tab for the failed job, then contact support with the datastore ID. |

The datastore ID is shown under the datastore name in the datastore list and in **General information** on the **Overview** tab. Include it whenever you contact support.

## Related

- [View events and the audit log](../Howto/Event-viewer.md)
- [Datastore settings](../Howto/Datastore-settings.md)
- [Upgrades and lifecycle management](../Howto/Upgrade-Lifecycle-mgmt.md)
