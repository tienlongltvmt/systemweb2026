# Pagination Module

Tập hợp tất cả logic và components liên quan đến pagination cho Select fields.

## 📁 Cấu Trúc

```
Pagination/
├── hooks/
│   └── usePaginatedSelect.js          # Hook xử lý pagination logic
├── components/
│   └── SelectWithPagination/          # Component Select có pagination
│       ├── index.jsx
└── constants/
    └── pagination.js                  # Constants: PAGE_SIZE, THRESHOLD, etc.
```

## 🚀 Sử Dụng

### Import Hook
```javascript
import usePaginatedSelect from '@commons/Pagination/hooks/usePaginatedSelect';
```

### Import Component
```javascript
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
```

### Import Constants
```javascript
import { SELECT_PAGE_SIZE, LOAD_MORE_THRESHOLD } from '@commons/Pagination/constants/pagination';
```

## 📝 Chi Tiết

Xem `components/SelectWithPagination/README.md` và `EXAMPLES.md` để biết cách sử dụng chi tiết.

