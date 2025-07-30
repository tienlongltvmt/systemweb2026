import { formatDataValueToId } from '@constants/shared';
import { isEmpty } from 'lodash';
const checkEmptyArray = (data) => {
    if (data?.length <= 0) return true;
    return false;
};

const checkListChange = (data) => {
    return (
        data?.filter((item) => {
            if (
                item.bad_request_type_ids?.length > 0 ||
                item.good_request_type_ids?.length > 0 ||
                item.score_quality > 0 ||
                item.score_performance > 0 ||
                item.score_attitude > 0 ||
                item.comment
            ) {
                return item;
            }
        }) ?? []
    );
};

const checkScoreEmpty = (item) => {
    if (item.score_quality === 0 || item.score_performance === 0 || item.score_attitude === 0)
        return true;
    return false;
};
const checkRangeScoreError = (item) => {
    const isRangerScoreError =
        (item.score_quality >= 1 && item.score_quality < 4) ||
        (item.score_performance >= 1 && item.score_performance < 4) ||
        (item.score_attitude >= 1 && item.score_attitude < 4);

    if (isEmpty(item?.comment) && isRangerScoreError) return true;
    return false;
};

const checkEmptyService = (item) => {
    if (checkEmptyArray(item?.bad_request_type_ids) && checkEmptyArray(item?.good_request_type_ids))
        return true;
    return false;
};
const checkConditionsVote = (item) => {
    const isEmptyScore = checkScoreEmpty(item);
    // for check error point 1 -> 4 and empty comment
    const isRangerScoreError = checkRangeScoreError(item);
    //  check dịch vụ hõ trợ
    const isEmptyService = checkEmptyService(item);

    if ((isEmptyScore || isRangerScoreError || isEmptyService) && !item.ignore) {
        return true;
    }
    return false;
};

const validateVoc = (data = []) => {
    const listChange = checkListChange(data);
    // voting normal
    const listErrors =
        listChange?.filter((r) => !r.ignore).filter((i) => checkConditionsVote(i)) ?? [];
    // white vote
    const listErrorsWhiteVote =
        data?.filter((r) => r.ignore).filter((i) => !i?.comment || i?.comment === '') ?? [];

    // if (!checkEmptyArray(listErrors) || !checkEmptyArray(listErrorsWhiteVote)) {
    const idsError = formatDataValueToId(listErrors);
    const idsErrorWhite = formatDataValueToId(listErrorsWhiteVote);
    const newList = data?.map((item) => {
        let newItem = { ...item };
        const isError = idsError.includes(item.id);
        const isErrorWhite = idsErrorWhite.includes(item.id);
        const errorService = checkEmptyService(item);
        const isRangerScoreError = checkRangeScoreError(item);
        const errorComment =
            (isRangerScoreError && !item.ignore) || (isEmpty(item?.comment) && item.ignore);

        if (isError || isErrorWhite) {
            newItem.error = true;
            if (errorComment) {
                newItem = {
                    ...newItem,
                    field_error: {
                        ...newItem['field_error'],
                        [`comment-${item?.target_department_id?.id}`]: 'nhap_ly_do_kien_nghi_khac',
                    },
                };
            }
            if (errorService && !newItem.ignore) {
                if (newItem?.bad_request_type_ids?.length <= 0) {
                    newItem = {
                        ...newItem,
                        field_error: {
                            ...newItem['field_error'],
                            [`bad_request_type_ids-${newItem?.target_department_id?.id}`]:
                                'chon_dich_vu_khong_hai_long_nhat',
                        },
                    };
                }

                if (newItem?.good_request_type_ids?.length <= 0) {
                    newItem = {
                        ...newItem,
                        field_error: {
                            ...newItem['field_error'],
                            [`good_request_type_ids-${newItem?.target_department_id?.id}`]:
                                'chon_dich_vu_hai_long_nhat',
                        },
                    };
                }
            }
        }
        return newItem;
    });
    return {
        data: newList ?? [],
        error: newList.filter((i) => i.error) ?? [],
    };
    // }
};

export { validateVoc, checkRangeScoreError, checkEmptyService };
