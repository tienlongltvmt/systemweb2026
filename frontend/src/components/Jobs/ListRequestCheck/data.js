export const filterValue = {
    person_charge: 3,
    sync_sap: 5,
}

export const filterOptions = [
    { id: filterValue.person_charge, label: 'nguoi_phu_trach' },
    { id: filterValue.sync_sap, label: 'yeu_cau_goc' },
];

export const listOptionAction = [
    {
        id: 1,
        value: 'draft',
        label: 'ban_nhap',
    },
    {
        id: 2,
        value: 'waiting_approve',
        label: 'cho_phe_duyet',
    },
    {
        id: 3,
        value: 'approved',
        label: 'da_phe_duyet',
    },
    {
        id: 4,
        value: 'reject',
        label: 'tu_choi',
    },
];