# Parameter groups

Available from CCX 1.51.

A parameter group is a named set of database parameter values for one database, version and configuration. You assign the group to one or more datastores, and CCX applies its values to every node of those datastores. When you change a value in the group, CCX applies the change to all datastores that use the group. The group's values are also applied to nodes CCX adds later (scaling, lifecycle management, automatic repair).

A datastore uses at most one parameter group at a time.

## Prerequisites

- A MariaDB, MySQL, PostgreSQL or Valkey datastore, or one that you are about to deploy. Parameter groups are not available for Microsoft SQL Server.
- To assign a group, the group must have the same database, version and configuration as the datastore.

## Create a parameter group

1. In the project, go to the **DB Parameters** tab.
2. Click **+ Create new group**.
3. In the **Create new DB parameter group** dialog, enter a **Group name** and a **Description**.
4. Select the **Vendor**, the **Version** and the **Configuration**, for example MySQL, 8.4 and Primary / Replicas (shown as **Master / Replicas** in the console). They must match the datastores that will use the group.

    The dialog shows the parameters you can change, with their **Current Value** and the **Max**, **Min** and default values.

5. Change the **Current Value** of each parameter you want to set.
6. Click **Create**.

    ![Create new DB parameter group dialog](../images/pg_create_a_new_parameter_group_part1.png)

The group appears in the list on the **DB Parameters** tab, with its **Group Name**, **Vendor and Version**, **Datastores** and **Descriptions**.

![List of parameter groups on the DB Parameters tab](../images/pg_overview_showing_all_parameter_groups.png)

## Assign a parameter group when you deploy a datastore

1. Click **+ Create datastore**.
2. In the **Configuration** step, open **Advanced Settings**.
3. Under **DB Settings**, select the group in **Parameter Group**.

    ![Parameter Group field under DB Settings in the Create datastore wizard](../images/pg_assign_create_datastore.png)

4. Complete the wizard and click **Finish**.

**Parameter Group** lists only the groups with the same database, version and configuration as the datastore. If the list is empty, create a matching group first.

See [Deploy a datastore](Deploy-a-Datastore.md) for the other steps of the wizard.

## Assign a parameter group to an existing datastore

1. Open the datastore and go to the **Settings** tab, then **DB Parameters**.
2. Click **Assign existing group**. If the datastore already has a group, click **Change group**.
3. In the **Assign DB parameter group** dialog, select the group in **DB parameter group**.
4. Click **Save**.

    ![Assign DB parameter group dialog](../images/pg_assign_parameter_group_to_datastore.png)

The **DB Parameters** subtab shows the group with the status **Pending** while CCX applies the values, and then **Synced**. The job also appears on the **Events & Logs** tab.

![Parameter group with the Pending status on the DB Parameters subtab](../images/pg_showing_sync_in_progress_pending.png)

If the status is **Not Synced** or **Sync Failed**, click **Re-sync group** to apply the values again. Check the **Events & Logs** tab for the cause of a failed job.

Some parameters take effect only after the database restarts. After you change such a parameter, reboot the nodes one at a time. See [Reboot a node](Reboot-a-node.md).

## Edit a parameter group

1. In the project, go to the **DB Parameters** tab.
2. In the row of the group, click **⋯** in the **Actions** column, then **Edit**.

    ![Actions menu of a parameter group with Edit, Duplicate and Delete](../images/pg_actions_on_a_parameter_group.png)

3. In the **Edit DB parameter group** dialog, change the parameter values.
4. Click **Update**, then **Yes** to confirm.

CCX applies the new values to every datastore that uses the group. Check the status on the **DB Parameters** subtab of each datastore.

You can also open the editor from the datastore: go to the **Settings** tab, then **DB Parameters**, and click the edit icon next to the group name.

:::warning

An edit changes the live configuration of every datastore that uses the group. Test a change on a test datastore first. To change only one datastore, duplicate the group, edit the copy and assign the copy to that datastore.

:::

## Duplicate a parameter group

1. In the project, go to the **DB Parameters** tab.
2. In the row of the group, click **⋯** in the **Actions** column, then **Duplicate**.

CCX creates a copy with the same values and the name `<GROUP_NAME>_COPY`. The copy is not assigned to any datastore.

## Delete a parameter group

You can delete a group only when no datastore uses it. Assign another group to its datastores first.

1. In the project, go to the **DB Parameters** tab.
2. In the row of the group, click **⋯** in the **Actions** column, then **Delete**.
3. Click **Yes** to confirm.

## Related

- [Change datastore settings](Datastore-settings.md)
- [Reboot a node](Reboot-a-node.md)
- [Terraform provider](Terraform-provider.md)
