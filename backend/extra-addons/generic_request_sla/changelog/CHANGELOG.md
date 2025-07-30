# Changelog

## Version 1.1.0

Automatically increase sequence for next SLA rule created.
This prevents unexpected change of Main SLA rule on request.


## Version 1.0.0

Now SLA rule can track `kanban_state` changes too.
For example, now it is possible to track time only for cases when
`kanban_state` is *Ready* or *In Progress*


## Version 0.14.0

- Added ability to specify different Working Time (Calendar) for different SLA rules and rule lines
- Added demo data to demonstrate such complex configuration
- Bigfix, recompute SLA when category changes (because there may be rule lines that depend on request category)


## Version 0.11.0

Added graph view for SLA Control lines


## Version 0.8.4

- Add integration with [web_tree_dynamic_colored_field](https://github.com/OCA/web/tree/11.0/web_tree_dynamic_colored_field)
  If this module is installed, SLA state field will be colored on tree view


