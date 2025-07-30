export const checkSearch = (value = '', keyword = '') => {
    const isExist = String(value).toLowerCase().includes(keyword.toLowerCase());

    return isExist;
};

export const handlePagingDataList = (data = [], limit = 20, page = 1) => {
    return data?.slice((page - 1) * limit, (page - 1) * limit + limit) || [];
};
