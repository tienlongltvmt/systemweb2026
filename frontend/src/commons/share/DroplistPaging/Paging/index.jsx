import { Box } from '@material-ui/core';
import Pagination from '@mui/material/Pagination';
import React, { memo, useCallback, useMemo } from 'react';
import useStyles from './styles';
const Paging = (props) => {
    const {
        limit = 20,
        setLimit,
        setPage,
        total = 0,
        page = 1
    } = props;
    const classes = useStyles();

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
        },
        [limit]
    );

    const handleChangePage = useCallback(
        (_, newPage) => {
            setPage && setPage(newPage);
        },
        [page]
    );

    return (
        <>
            <Box className={classes.root} >
                <Pagination
                    size="small"
                    selected={true}
                    defaultValue={1}
                    className={classes.rootPagination}
                    count={count}
                    page={page > 0 ? page : 1}
                    onChange={handleChangePage}
                />
            </Box>
        </>
    );
};

export default memo(Paging);
