import { Box, FormControl, Typography } from '@material-ui/core';
import React, { useCallback, useMemo, memo } from 'react';
import useStyles from './styles';
import Select from '@newCommon/Select';
import { useTranslation } from 'react-i18next';
import icons from '@assets/icon';
import clsx from 'clsx';
import { to } from 'react-spring';
const CustomizePagination = (props) => {
    const {
        limit = 20,
        setLimit,
        setPage,
        total = 0,
        page = 1,
        isShowLimit = true,
        viewLimit = false,
        pageSelectMenuPlacement, // 'top' | 'bottom' | 'auto' - dropdown trang mở lên trên hay xuống dưới
        dataListLimit = [{
            label: '20',
            value: 20,
        }, {
            label: '50',
            value: 50,
        }, {
            label: '100',
            value: 100,
        }],
        onChange,
        classCustomRoot,
    } = props;
    const classes = useStyles();
    const { t } = useTranslation();

    const count = useMemo(() => {
        let count_page = Math.floor(total / limit);
        if (Math.floor(total % limit) > 0) {
            count_page += 1;
        }
        return count_page > 0 ? count_page : 1;
    }, [total, limit]);

    const handleChangeLimit = useCallback(
        (event) => {
            setLimit && setLimit(event.value);
            setPage && setPage(1);
            onChange && onChange({ limit: event.value, page: 1 });
        },
        [limit]
    );

    const handleChangePage = useCallback(
        (newPage) => {
            setPage && setPage(newPage);
            onChange && onChange({ limit: limit, page: newPage });
        },
        [page, limit]
    );

    const pageOptions = Array.from({ length: count }, (_, index) => ({
        label: `${index + 1}`,
        value: index + 1,
    }));

    return (
        <>
            {total > 0 && (
                <Box px={2} className={clsx(classes.root, 'pagination-wrapper', {[classCustomRoot]:!!classCustomRoot})}>
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '14px',
                        }}
                    >
                        {' '}
                        {isShowLimit && (
                            <>
                                <Typography className={classes.textDefault}>{t('hien_thi')}</Typography>
                                {viewLimit ? (
                                    <Typography className={classes.textDefault}>
                                        {limit > total ? total : limit}
                                    </Typography>
                                ) : (
                                    <FormControl
                                        style={{
                                            width: 84,
                                            '&. MuiOutlinedInput-root': {
                                                height: 32,
                                            },
                                        }}
                                    >
                                        <Select
                                            value={limit}
                                            style={{ height: 32 }}
                                            onChange={handleChangeLimit}
                                            options={dataListLimit}
                                        >
                                        </Select>
                                    </FormControl>
                                )}
                                <Typography className={classes.textDefault}>
                                    {`/ ${total ? total : 0} ${t('ban_ghi')}`}
                                </Typography>
                            </>
                        )}
                    </div>
                    {
                        page > 0 && (
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                }}
                            >
                                <img width={30} height={30} src={icons.arrowLeft}
                                    onClick={() => {
                                        if(page > 1) {
                                            handleChangePage(page - 1);
                                        }
                                    }}
                                    alt="icon-arrow-left" style={{marginRight: 16, cursor: 'pointer'}} />
                                <Typography className={classes.textDefault}>Trang</Typography>
                                <FormControl
                                    style={{
                                        '&. MuiOutlinedInput-root': {
                                            height: 32,
                                        },
                                    }}
                                >
                                    <Select
                                        value={page > 0 ? page : 1}
                                        width={78}
                                        height={36}
                                        onChange={(newValue) => {
                                            handleChangePage(newValue.value);
                                        }}
                                        options={pageOptions}
                                        menuPlacement={pageSelectMenuPlacement}
                                        selectStyles={{
                                            menu: (provided) => ({
                                                ...provided,
                                                zIndex: 9999,
                                            }),
                                            menuList: (provided) => ({
                                                ...provided,
                                                padding: 0,
                                            }),
                                        }}
                                        menuShouldScrollIntoView={false}
                                    />
                                </FormControl>
                                <Typography className={classes.textDefault}>
                                    /{count}
                                </Typography>
                                <img width={30} height={30} src={icons.arrowRightPagin}
                                    onClick={() => {
                                        if(page < count) {
                                            handleChangePage(page + 1);
                                        }
                                    }}
                                    alt="icon-arrow-right"  style={{marginLeft: 16, cursor: 'pointer'}}/>
                            </div>
                        )
                    }
                </Box>
            )}
        </>
        
    );
};

export default memo(CustomizePagination);
