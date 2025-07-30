# Changelog

## Version 1.2.0

- Add request event category Project Task Events
- Added new request event types:
    - Task stage changed
    - Task closed
    - All tasks closed


## Version 1.0.2

Use separate buttons to create task and view related tasks on request form


## Version 1.0.0

Changed *Task <-> Request* relation from *many2many* to *many2one*.

**This is backward incompatible change**

Data is automatically migrated, but in case when single task have
multiple related requests then only first request will be saved.
Old data kept unchanged, but hidden from UI and will be removed
in one of next versions

---

Improved UI: added `request_id` field to search view and form view



