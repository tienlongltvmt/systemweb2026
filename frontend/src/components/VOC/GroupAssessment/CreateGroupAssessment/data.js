export const defaultValueRanking = {
    code: '',
    name: '',
    category_id: '',
    org_department_id: null,
    department_ids: [],
};
export const defaultValueRating = {
    code: '',
    name: '',
    org_department_id: null,
    department_ids: [],
};

export const handleError = (i = {}, index, type) => {
    let errors = {
        [`code-${index}-${type}`]: null,
        [`name-${index}-${type}`]: null,
        [`category_id-${index}-${type}`]: null,
    };
    if (_.isEmpty(i?.code)) {
        errors[`code-${index}-${type}`] = { message: 'nhap_ma_nhom' };
    }
    if (_.isEmpty(i?.name)) {
        errors[`name-${index}-${type}`] = { message: 'nhap_ten_nhom' };
    }
    if (!i?.category_id?.id && type !== 'rating') {
        errors[`category_id-${index}-${type}`] = { message: 'chon_lop_danh_gia' };
    }
    return {
        ...i,
        errors,
    };
};

export const convertValue = (data) => {
    return {
        period_id: data.period_id?.id ?? undefined,
        group_ranking: data.group_ranking.map((item) => {
            return {
                ...item,
                category_id: item?.category_id?.id ?? undefined,
                org_department_id: item?.org_department_id?.id ?? undefined,
            };
        }),
        group_assessment: data.group_assessment.map((item) => {
            return {
                ...item,
                category_id: item?.category_id?.id ?? undefined,
                org_department_id: item?.org_department_id?.id ?? undefined,
            };
        }),
    };
};

export const getDefaultDataSelected = (data, groupRanking) => {
    const ids = [];
    getSelectedIds(data, ids);
    const newGroupRanking = groupRanking?.map((i) => {
        return {
            ...i,
            department_ids: ids,
        };
    });
    return {
        newGroupRanking,
        ids,
    };
};

export const getSelectedIds = (arr, idSeclects) => {
    for (let i = 0; i < arr.length; i++) {
        const ele = arr[i];
        if (ele.default && ele.enable) {
            idSeclects.push(ele?.id);
        }
        if (ele.child_ids && ele.child_ids.length > 0) {
            getSelectedIds(ele.child_ids, idSeclects);
        }
    }
};
