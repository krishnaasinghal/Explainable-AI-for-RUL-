# C-MAPSS Dataset Documentation

The repository uses NASA C-MAPSS turbofan engine data. Counts below are from
the raw text files in `backend/data`; the supplied NASA readme is inconsistent
for the FD004 trajectory counts.

| Subset | Train engines | Test engines | Train records | Test records | Operating conditions | Fault modes |
|---|---:|---:|---:|---:|---:|---|
| FD001 | 100 | 100 | 20,631 | 13,096 | 1 | HPC degradation |
| FD002 | 260 | 259 | 53,759 | 33,991 | 6 | HPC degradation |
| FD003 | 100 | 100 | 24,720 | 16,596 | 1 | HPC degradation, fan degradation |
| FD004 | 249 | 248 | 61,249 | 41,214 | 6 | HPC degradation, fan degradation |

Each row contains engine unit ID, cycle, three operating settings, and 21
sensor measurements. The training files end at failure. Test files end before
failure and have supplied RUL values for the final test observation.

## RUL target definitions

- **Training:** `max_cycle(unit_id) - current_cycle`, capped at 125.
- **Test raw:** original value from `RUL_FDxxx.txt`.
- **Test capped:** original test RUL clipped to [0, 125].

Both test definitions are reported separately. Supplied test RUL values exceed
125 for 11 FD001, 57 FD002, 15 FD003, and 67 FD004 engines.

The data are simulated and should not be used for operational maintenance or
safety-critical decisions.
