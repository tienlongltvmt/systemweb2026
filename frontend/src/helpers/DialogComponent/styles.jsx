/**
 */

import { colors } from '@constants/colors';
import { createStyles, Theme } from '@material-ui/core/styles';
 
const styles = () => createStyles({
    // cover bug không thể scroll xuống phần button "Mời đánh giá" và "Đánh giá" ở các màn hình nhỏ
    scrollCtrl: {
        maxHeight: '700px',
    },
    dialogTitle: {
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'white',
        height: '70px',
        paddingLeft: '30px',
    },
    title: {
        fontSize: 24,
        fontWeight: 600,
        color: colors.systemBlack
        
    },
    btnButton: {
        borderRadius: 6,
        width: 94,
        height: 40,
        color: colors.pink,
        '&:hover': {
            backgroundColor: colors.backgroundRed,
        },
    },
    dialogActionStyle: {
        justifyContent: 'center',
        gap: 10,
    },
    dialogActionRatingStyle: {
        justifyContent: 'center',
        paddingRight: 32,
        marginBottom: 20,
        '& >div': {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10
        }
    },
    btnSave: {
        borderRadius: 30,
        width: 73,
    },
    btnSaveCustom: {
        width: 100,
    },
    btnEdit: {
        width: 100,
    },
    btnAction: {
        borderRadius: 30,
        paddingLeft: 0,
        paddingRight: 0,
    },
    grouped: {
        minWidth: 27,
        height: 30,
    },
    groupedHorizontal: {
        marginRight: 2,
    },
    boxDialog: {
        '& .MuiDialog-container': {
            '& .MuiDialog-paper': {
                borderRadius: 0,
                overflow: 'visible',
            },
            '& .MuiDialogContent-root': {
                width: '100%',
                padding: '8px 16px',
                overflow: 'visible',
                // maxHeight:window.innerHeight < 800 ? 550 : 700, // Giá trị không cập nhật khi resize window & Có thể undefined trong SSR, lỗi không thể scroll xuông phần button đánh giá ở màn hình nhỏ
            },
            '& .MuiPaper-root': {
                position: 'static',
                borderRadius: 20
            },
            '& .MuiDialogTitle-root': {
                padding: '0 !important'
            }
        },
        '@global': {
            '*::-webkit-scrollbar-track': {
                margin: 8,
            },
        },
    },
    boxDialogS: {
        '& .MuiDialog-container': {
            '& .MuiPaper-root': {
                position: 'static',
                width: 1600,
                '& .MuiDialogContent-root': {
                    width: '100%',
                    // maxHeight:window.innerHeight < 800 ? 600 : 700,
                },
            },
            '& .MuiDialog-paper': {
                width: '86%',
                borderRadius: 0
            },
            '& .MuiDialogTitle-root': {
                padding: '0 !important'
            }
 
        },
        '@global': {
            '*::-webkit-scrollbar-track': {
                margin: 8,
            },
        },
    },
    dialogButtonClose:{
        color: colors.colorText,
        top: 8
    },
    dialogButtonHelp:{
        color: colors.colorPlaceHolder,
        fontSize: 24
    },
    dividerLine:{
        color: colors.lighterGray
    },
    submit: {
        height: 40,
        backgroundColor: '#007FFF',
        color:'white',
        '&:hover': {
            backgroundColor: '#007FFF',
        },
        borderRadius: 5,
        width: 161,
        cursor: 'pointer'
    },
    disableButton:{
        backgroundColor: '#949494',
    },
    cancel: {
        height: 40,
        backgroundColor: '#949494',
        color:'white',
        borderRadius: 5,
        '&:hover': {
            backgroundColor: '#949494',
        },
        marginRight: 14,
        width: 162,
        cursor: 'pointer'
    },
    submitActionBottom: {
        height: 40,
        backgroundColor: '#007FFF',
        color:'white',
        '&:hover': {
            backgroundColor: '#007FFF',
        },
        borderRadius: 5,
        width: 162,
        cursor: 'pointer'
    },
    cancelAction: {
        height: 40,
        backgroundColor: '#C4C4C4',
        color:'white',
        '&:hover': {
            backgroundColor: '#C4C4C4',
        },
        borderRadius: 5,
        width: 162,
        marginRight: '10px',
        cursor: 'pointer'
    },
    closeBox:{
        position: 'absolute',
        top: 0,
        right: '15px',
    },
    '@media (max-width: 500px)': {
        boxDialog:{
               '& .MuiDialogContent-root': {
            padding:8
        }
        },
      }
});
 
export default styles;
