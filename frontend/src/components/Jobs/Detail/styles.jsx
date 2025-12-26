import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';
const styleBoxStatus = {
    borderRadius: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4px 8px',
    height: 25,
    fontSize: '14px',
    lineHeight: '16px',
    background: 'rgba(160, 160, 160, 0.16)',
};
export default makeStyles((theme) => ({
    root: {
        backgroundColor: colors.white,
        // overflow: 'auto',
        // height: 'calc(100vh - 128px)',
        overflow: 'hidden',
        '& .MuiTabs-root': {
            marginBottom: 20,
        },
    },
    otherInfoContainer: {
      padding: '40px 0',
      margin: '40px 0',
      borderTop: `1px solid ${colors.otherBorderC1}`,
      borderBottom: `1px solid ${colors.otherBorderC1}`,
    },
    rootHeader: {
        gap: 8,
        width: '100%',
        display: 'flex',
        paddingTop: 5,
        flexDirection: 'column',
        '& .MuiBox-root-198': {
            // width: '20%',
        },
        '& .MuiGrid-root': {
            padding: 0,
            borderBottom: 'unset',
        },
    },
    rootTitle: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    rootStatus: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 8,
    },
    headingStatus: {
        color: '#FFFFFF',
        ...styleBoxStatus,
    },
    headingNameRequest: {
        color: '#292D32',
        fontWeight: 'bold',
        ...styleBoxStatus,
        fontSize: 12,
    },
    headingCreateUser: {
        color: '#292D32',
        fontWeight: 'bold',
        ...styleBoxStatus,
        fontSize: 12,
    },
    heading: {
        fontWeight: 'bold',
        color: 'rgb(0, 0, 0)',
        fontSize: 18,
        ...FONT_CONST,
    },
    footer: {
        zIndex: 100,
        position: 'fixed',
        width: '100%',
        bottom: 0,
        left: 0,
        padding: '0 24px',
        paddingLeft: 370,
        height: 100,
        gap: 24,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0px -2px 16px rgba(141, 141, 147, 0.1)',
        background: '#ffffff',
        right: 0,
        backgroundColor: '#ffffff',
        [theme.breakpoints.down('sm')]: {
            paddingLeft: 24,
            height: 'auto',
            minHeight: 60,
            maxHeight: 180,
            flexDirection: 'row',
            alignItems: 'flex-start',
            padding: '8px 16px',
            overflowY: 'auto',
        },
        [theme.breakpoints.down('sm')]: {
            height: 'auto',
            minHeight: 60,
            maxHeight: 200,
            gap: 0,
            paddingLeft: 16,
            padding: '8px 16px',
            flexDirection: 'column',
            alignItems: 'flex-start',
            overflowY: 'auto',
        },
    },
    checkboxFooter: {
        display: 'flex',
        gap: 12,
        alignItems: 'center',
        flex: '0 0 auto',
        height: 60,
        [theme.breakpoints.down('sm')]: {
            flex: '0 0 auto',
            height: 'auto',
            minHeight: 40,
            marginBottom: 8,
            width: '100%',
        },
        [theme.breakpoints.down('sm')]: {
            flex: '0 0 auto',
            height: 'auto',
            minHeight: 40,
            marginBottom: 8,
            width: '100%',
        },
    },
    groupButton: {
        display: 'flex',
        gap: 12,
        alignItems: 'center',
        flexWrap: 'nowrap',
        justifyContent: 'flex-start',
        flex: '1 1 auto',
        height: '50px',
        overflow: 'auto',
        WebkitOverflowScrolling: 'touch',
        msOverflowStyle: 'auto', /* Hiển thị thanh scroll trên IE và Edge */
        scrollbarWidth: 'thin', /* Hiển thị thanh scroll mỏng trên Firefox */
        '&::-webkit-scrollbar': {
            height: '8px', /* Chiều cao của thanh scroll */
            width: '8px',
            display: 'none', /* Ẩn thanh scroll khi không sử dụng */
        },
        '&:hover::-webkit-scrollbar': {
            display: 'block', /* Hiển thị thanh scroll khi hover */
        },
        '&::-webkit-scrollbar-track': {
            background: '#f1f1f1', /* Màu nền của thanh scroll */
            borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb': {
            background: '#ccc', /* Màu của thanh scroll */
            borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb:hover': {
            background: '#999', /* Màu của thanh scroll khi hover */
        },
        minWidth: 0,
        
        [theme.breakpoints.down('sm')]: {
            justifyContent: 'flex-start',
            gap: 10,
            flexWrap: 'nowrap',
            height: 'auto',
            minHeight: 50,
            paddingRight: 8,
            overflowX: 'auto',
            overflowY: 'hidden',
        },
        [theme.breakpoints.down('sm')]: {
            justifyContent: 'flex-start',
            gap: 8,
            flexWrap: 'wrap', /* Cho phép xuống dòng trên mobile */
            height: 'auto',
            maxHeight: 200,
            paddingRight: 8,
            paddingBottom: 8,
            overflowY: 'auto',
        },
    },
    btnDefault: {
        [theme.breakpoints.down('sm')]: {
            minWidth: 100,
            maxWidth: 140,
            height: 36,
            flex: '0 0 auto',
            margin: '0 4px',
        },
        [theme.breakpoints.down('sm')]: {
            width: '100%',
            maxWidth: '100%',
            margin: '4px 0',
        },
    },
    btnReceive: {
      color: colors.brandSecondC1000,
        [theme.breakpoints.down('sm')]: {
            minWidth: 100,
            maxWidth: 140,
            height: 36,
            flex: '0 0 auto',
            margin: '0 4px',
        },
        [theme.breakpoints.down('sm')]: {
            width: '100%',
            maxWidth: '100%',
            margin: '4px 0',
        },
    },
    btnAddRequest: {
        [theme.breakpoints.down('sm')]: {
            minWidth: 100,
            maxWidth: 140,
            height: 36,
            flex: '0 0 auto',
            margin: '0 4px',
        },
        [theme.breakpoints.down('sm')]: {
            width: '100%',
            maxWidth: '100%',
            margin: '4px 0',
        },
    },
    btnAdjustSla: {
        [theme.breakpoints.down('sm')]: {
            minWidth: 100,
            maxWidth: 140,
            height: 36,
            flex: '0 0 auto',
            margin: '0 4px',
        },
        [theme.breakpoints.down('sm')]: {
            width: '100%',
            maxWidth: '100%',
            margin: '4px 0',
        },
    },
    btnActionCancel: {
        [theme.breakpoints.down('sm')]: {
            minWidth: 100,
            maxWidth: 140,
            height: 36,
            flex: '0 0 auto',
            margin: '0 4px',
        },
        [theme.breakpoints.down('sm')]: {
            width: '100%',
            maxWidth: '100%',
            margin: '4px 0',
        },
    },
    btnActionWaitDone: {
        [theme.breakpoints.down('sm')]: {
            minWidth: 100,
            maxWidth: 140,
            height: 36,
            flex: '0 0 auto',
            margin: '0 4px',
        },
        [theme.breakpoints.down('sm')]: {
            width: '100%',
            maxWidth: '100%',
            margin: '4px 0',
        },
    },
    boxMargin: {
        '& .MuiTextField-root': {
            display: 'flex',
            alignItems: 'center',
            border: 'none',
            borderBottom: '1px solid gray',
            borderRadius: 0,
            background: '#F7F8FD',
            boxShadow: 'inset 0px -1px 0px rgba(0, 0, 0, 0.25)',
            maxWidth: 240,
            minWidth: 110,
            width: '100%',
        },
    },
    btnAdd: {
        border: '1px solid #007FFF',
        boxSizing: 'border-box',
        borderRadius: '4px',
        height: 36,
        width: 120,

        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',

        fontSize: '14px',
        lineHeight: '16px',
        textAlign: 'center',
        color: '#007FFF',
    },
    divBtn: {
        display: 'flex',
        flexWrap: 'nowrap',
        gap: '12px',
        justifyContent: 'flex-start',
        alignItems: 'center',
        flex: '1 1 auto',
        height: 50,
        overflow: 'auto',
        overflowY: 'hidden',
        padding: '12px 0',
        WebkitOverflowScrolling: 'touch',
        msOverflowStyle: 'auto', /* Hiển thị thanh scroll trên IE và Edge */
        scrollbarWidth: 'thin', /* Hiển thị thanh scroll mỏng trên Firefox */
        '&::-webkit-scrollbar': {
            height: '8px', /* Chiều cao của thanh scroll */
            width: '8px',
            display: 'none', /* Ẩn thanh scroll khi không sử dụng */
        },
        '&:hover::-webkit-scrollbar': {
            display: 'block', /* Hiển thị thanh scroll khi hover */
        },
        '&::-webkit-scrollbar-track': {
            background: '#f1f1f1', /* Màu nền của thanh scroll */
            borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb': {
            background: '#ccc', /* Màu của thanh scroll */
            borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb:hover': {
            background: '#999', /* Màu của thanh scroll khi hover */
        },
        width: '100%',
        minWidth: 0,
        
        [theme.breakpoints.down('sm')]: {
            gap: '10px',
            flexWrap: 'nowrap',
            height: 'auto',
            minHeight: 50,
            overflowX: 'auto',
            overflowY: 'hidden',
            padding: '8px 0',
        },
        [theme.breakpoints.down('sm')]: {
            flexWrap: 'wrap', /* Cho phép xuống dòng trên mobile */
            height: 'auto',
            overflowY: 'auto',
        },
    },
    divNoData: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '18px',
        lineHeight: '22px',
        color: '#000',
        fontWeight: 'bold',
    },
    resultDone: {
        borderRadius: 10,
        backgroundColor: 'rgb(255, 255, 255)',
        padding: 16,
        marginBottom: 16,
    },
    btnAssignment: {
        [theme.breakpoints.down('sm')]: {
            minWidth: 100,
            maxWidth: 140,
            height: 36,
            flex: '0 0 auto',
            margin: '0 4px',
        },
        [theme.breakpoints.down('sm')]: {
            width: '100%',
            maxWidth: '100%',
            margin: '4px 0',
        },
    },
    btnAddUploadFile: {
        [theme.breakpoints.down('sm')]: {
            minWidth: 100,
            maxWidth: 140,
            height: 36,
            flex: '0 0 auto',
            margin: '0 4px',
        },
        [theme.breakpoints.down('sm')]: {
            width: '100%',
            maxWidth: '100%',
            margin: '4px 0',
        },
    },
    departmentReviews: {
        [theme.breakpoints.down('sm')]: {
            minWidth: 100,
            maxWidth: 140,
            height: 36,
            flex: '0 0 auto',
            margin: '0 4px',
        },
        [theme.breakpoints.down('sm')]: {
            width: '100%',
            maxWidth: '100%',
            margin: '4px 0',
        },
    },
    btnReject: {
        [theme.breakpoints.down('sm')]: {
            minWidth: 100,
            maxWidth: 140,
            height: 36,
            flex: '0 0 auto',
            margin: '0 4px',
        },
        [theme.breakpoints.down('sm')]: {
            width: '100%',
            maxWidth: '100%',
            margin: '4px 0',
        },
    },
    btnBack: {
        [theme.breakpoints.down('sm')]: {
            minWidth: 100,
            maxWidth: 140,
            height: 36,
            flex: '0 0 auto',
            margin: '0 4px',
        },
        [theme.breakpoints.down('sm')]: {
            width: '100%',
            maxWidth: '100%',
            margin: '4px 0',
        },
    },
    btnRefuseCompleted: {
        [theme.breakpoints.down('sm')]: {
            minWidth: 100,
            maxWidth: 140,
            height: 36,
            flex: '0 0 auto',
            margin: '0 4px',
        },
        [theme.breakpoints.down('sm')]: {
            width: '100%',
            maxWidth: '100%',
            margin: '4px 0',
        },
    },
    btnConfirmCompleted: {
        [theme.breakpoints.down('sm')]: {
            minWidth: 100,
            maxWidth: 140,
            height: 36,
            flex: '0 0 auto',
            margin: '0 4px',
        },
        [theme.breakpoints.down('sm')]: {
            width: '100%',
            maxWidth: '100%',
            margin: '4px 0',
        },
    },
    btnWaiting: {
        [theme.breakpoints.down('sm')]: {
            minWidth: 100,
            maxWidth: 140,
            height: 36,
            flex: '0 0 auto',
            margin: '0 4px',
        },
        [theme.breakpoints.down('sm')]: {
            width: '100%',
            maxWidth: '100%',
            margin: '4px 0',
        },
    },
    changePassword: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'column',
      gap: 8,
      '& .titleChangePassword': {
        color: colors.systemBlack,
        fontWeight: 600,
        fontSize: 24,
        lineHeight: '150%',
        letterSpacing: '0px',
      },
      '& .subTitleChangePassword': {
        color: colors.systemBlack,
        fontWeight: 400,
        fontSize: 16,
        lineHeight: '150%',
        letterSpacing: '0px',
      }
    },
    titleItem: {
        color: '#333333e3',
        fontSize: '14px',
        fontWeight: '400',
        lineHeight: '150%',
        letterSpacing: '0px',
    },
    valueItem: {
        color: '#151515 !important',
        fontSize: '16px',
        flexBasis: '55%',
        fontWeight: '400',
        lineHeight: '150%',
        letterSpacing: '0px',
    }
}));
