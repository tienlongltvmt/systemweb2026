import { Box, FormControl, Typography } from '@material-ui/core';
import React from 'react';
import useStyles from './styles';
import Select from '@newCommon/Select';
import icons from '@assets/icon';
export default function PaginationCustom({rowsPerPage,handleChangeRowsPerPage,handleChangePage,totalRecord,page,count,showRowPages=true,isContactPage=false}) {
    const classes = useStyles();

    // Tạo options cho các trang từ 1 đến count
    const pageOptions = Array.from({ length: count }, (_, index) => ({
      label: `${index + 1}`,
      value: index + 1,
    }));

    return (
        <>
        <Box
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            width: '100%',
            alignsItem: 'center',
            marginTop: 16
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
            }}
          > {
            showRowPages &&
            <>
              <Typography className={classes.textDefault}>Hiển thị</Typography>
            {isContactPage === true ? (
              <Typography className={classes.textDefault}>{rowsPerPage > totalRecord ? totalRecord : rowsPerPage}</Typography>
            ) : <FormControl
              style={{
                width: 84,
                '&. MuiOutlinedInput-root': {
                  height: 32,
                },
              }}
            >
              <Select
                value={rowsPerPage}
                style={{ height: 36, width: 92 }}
                onChange={handleChangeRowsPerPage}
                isSearchable={false}
                options={[{
                  label: '20',
                  value: 20,
                }, {
                  label: '50',
                  value: 50,
                }, {
                  label: '100',
                  value: 100,
                }]}
              />
            </FormControl>}
            <Typography className={classes.textDefault}>
              /{totalRecord ? totalRecord : 0} bản ghi
            </Typography>
            </>
            }
          </div>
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
            alt="icon-arrow-left"
              style={{
                marginRight: 16,
                cursor: page > 1 ? 'pointer' : 'not-allowed',
                opacity: page > 1 ? 1 : 0.2
              }} 
            />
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
                menuPlacement="top"
                onChange={(newValue) => {
                  // Gọi handleChangePage với event và newValue để giữ nguyên logic cũ
                  handleChangePage(newValue.value);
                }}
                options={pageOptions}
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
            alt="icon-arrow-right" 
              style={{
                marginLeft: 16, cursor: page < count ? 'pointer' : 'not-allowed', opacity: page < count ? 1 : 0.2
              }}
            />
          </div>
        </Box>
        </>
    )
}
