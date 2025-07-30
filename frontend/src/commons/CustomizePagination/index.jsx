import { Box, FormControl, Typography } from '@material-ui/core';
import Pagination from '@mui/material/Pagination';
import React, { useCallback, useMemo, memo } from 'react';
import useStyles from './styles';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import { useTranslation } from 'react-i18next';
const CustomizePagination = (props) => {
    const {
        limit = 20,
        setLimit,
        setPage,
        total = 0,
        page = 1,
        isShowLimit = true,
        viewLimit = false,
        dataListLimit = [10, 20, 50, 100],
        onChange,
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
            setLimit && setLimit(event.target.value);
            setPage && setPage(1);
            onChange && onChange({ limit: event.target.value, page: 1 });
        },
        [limit]
    );

    const handleChangePage = useCallback(
        (_, newPage) => {
            setPage && setPage(newPage);
            onChange && onChange({ limit: limit, page: newPage });
        },
        [page, limit]
    );

    return (
        <>
            <Box px={2} className={classes.root}>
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
                                    >
                                        {dataListLimit.map((item, index) => {
                                            return (
                                                <MenuItem value={item} key={`${item}-${index}`}>
                                                    {item}
                                                </MenuItem>
                                            );
                                        })}
                                    </Select>
                                </FormControl>
                            )}
                            <Typography className={classes.textDefault}>
                                {`${t('trong')} ${total ? total : 0} ${t('ban_ghi')}`}
                            </Typography>
                        </>
                    )}
                </div>
                <Pagination
                    selected={true}
                    defaultValue={1}
                    className={classes.rootPagination}
                    count={count}
                    variant='outlined'
                    shape='rounded'
                    page={page > 0 ? page : 1}
                    onChange={handleChangePage}
                    siblingCount={0}
                />
            </Box>
        </>
    );
};

export default memo(CustomizePagination);
