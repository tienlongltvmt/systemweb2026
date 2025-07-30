import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';
import { FONT_CONST } from '@constants/fontSize';


export default makeStyles((theme) => ({
    container: {},
    boxRoot:{
        "& .MuiTableContainer-root":{
        overflowX: 'initial !important',
        overflowY:'unset'
        }
    },
    customTableContainer: {
        overflowX: 'initial !important'
    },
    headerContainer: {
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        borderWidth: 0,
    },
    headerFilter: {
        width: '3%',
        backgroundColor: colors.lightGray,
        '& focus': {
            backgroundColor: colors.mediumGray,
        },
        '&:hover': {
            backgroundColor: colors.mediumGray,
        },
    },
    headerSearch: {
        width: '97%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: colors.smokeWhite,
        marginLeft: 10,
        paddingLeft: 10,
        paddingRight: 22,
        paddingTop: 20,
        paddingBottom: 20,
    },
    headerSelect: {
        width: '100%',
        flexWrap: 'wrap',
        display: 'flex',
        alignItems: 'center',
        padding: '16px 0',
        gap: '16px',
        '& .MuiFormControl-root': {
            width: '195px',
        },
        '& .select__control': {
            height: 36,
        },
    },
    headerSelectBot: {
        width: '100%',
        marginTop: 20,
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    headerSelectBotIpad: {
        width: '100%',
        marginTop: 20,
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    headerSelectBottomIpad: {
        width: '70%',
        marginTop: 20,
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        marginLeft: '-2%',
    },
    iconFilter: {
        width: 16.7,
        height: 16.7,
    },
    headerSearchTitle: {
        fontSize: 24,
        fontWeight: '400',
        color: colors.black,
        marginBottom: 25,
        marginTop: -10,
    },

    button: {
        display: 'flex',
        alignItem: 'center',
        gap: 28,
    },
    //////////////////////////
    formControl: {
        '& .MuiFormControl-marginNormal': {
            marginTop: 0,
            marginBottom: 0,
        },
        minHeight: 40,
    },

    TableContainer: {
        width: '100%',
        display: 'block',
        height: '100%',
        overflowX: 'initial !important'
    },
    resizing: {
        display: 'inline-block',
        background: '#F3F6F9',
        width: 5,
        height: '100%',
        position: 'absolute',
        right: 0,
        top: 0,
        transform: 'translateX(50%)',
        zIndex: 1,
        '&:hover': {
            backgroundColor: '#bdbdbd',
        },
    },
    Table: {
        '& .MuiTableCell-root': {
            textAlgin: 'left',
            paddingRight: 4
        },
        '& .MuiPaginationItem-root': {
            background: '#007FFF !important',
        },
        '& .MuiTableCell-stickyHeader': {
            left: 'auto'
        }
    },
   
    buttonRemove: {
        width: 120,
        height: 40,
        backgroundColor: colors.darkGray,
        color: colors.white,
        marginLeft: 4,
        padding: 0,
        paddingLeft: 4,
        borderRadius: 5,
        border: 'none',
    },
    buttonAdd: {
        width: 120,
        height: 40,
        backgroundColor: colors.lightYellow,
        marginLeft: 4,
        padding: 0,
        paddingLeft: 4,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
        color: colors.white,
    },
    boxSearch: {
        '& .MuiInputBase-root': {
            height: '36px !important',
        },
    },
    TableHead: {
        '& .MuiTableCell-root': {
            borderBottom: '1px dashed #E6E8EC !important',
            fontFamily: FONT_CONST.fontFamily,
            fontStyle: 'normal',
            fontWeight: 'bold',
            fontSize: '14px',
            lineHeight: '20px',
            color: '#6F7092',
        },
        '& .MuiCheckbox-indeterminate': {
            color: '#4F4F4F !important',
        },
    },
    TableBody: {
        '& .MuiTableCell-root': {
            borderBottom: '1px dashed #E6E8EC !important',
            fontFamily: FONT_CONST.fontFamily,
            fontStyle: 'normal',
            fontWeight: 'normal',
            fontSize: '14px',
            lineHeight: '20px',
            color: '#393A5C',
            padding: '0px 16px'
        },
    },
    tableCell: {
        '.css-1ex1afd-MuiTableCell-root': {
            padding: '0px 16px 0px 0px !important'
        }
    },
    checkBoxSelected: {
        height: 24,
        width: 24,
    },
    textDefault: {
        fontFamily: FONT_CONST.fontFamily,
        fontStyle: 'normal',
        fontWeight: 'normal',
        fontSize: '14px',
        lineHeight: '20px',
        color: '#000',
    },
    rootPagination: {
        fontSize: '14px',
        lineHeight: '20px',
        '& .Mui-selected': {
            color: '#FFFFFF',
            backgroundColor: '#007FFF !important',
            border: '1px solid #FFFFFF',
            borderRadius: '4px',
        },
    },
    rootPopup: {
        zIndex: 1050,
        position: 'absolute',
        background: '#ffffff',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        padding: 45,
        borderRadius: 4,
        border: 'none',
        outline: 'none',
    },
    titlePopup: {
        fontFamily: FONT_CONST.fontFamily,
        fontStyle: 'normal',
        fontWeight: 'bold',
        fontSize: '24px',
        lineHeight: '29px',
        display: 'flex',
        alignItems: 'center',
        textAlign: 'center',
        color: '#393A5C',
        justifyContent: 'center',
        margin: '12px 0',
    },
    contentPopup: {
        fontFamily: FONT_CONST.fontFamily,
        fontStyle: 'normal',
        fontWeight: 'normal',
        fontSize: '14px',
        lineHeight: '17px',
        display: 'flex',
        alignItems: 'center',
        textAlign: 'center',
        color: '#000',
        justifyContent: 'center',
    },
    footer: {
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 61,
        gap: 16,
        '& .MuiButton-root': {
            width: '118px',
            height: '36px',
            borderRadius: '4px',
            fontSize: '14px',
            lineHeight: '17px',
        },
    },
    statusActionValidated: {
        backgroundColor: 'rgba(39, 174, 96, 0.1);',
        color: '#0eab38',
        height: 30,
        width: 80,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '1rem',
    },
    statusActionExpire: {
        backgroundColor: '#f5d2d0',
        color: '#e82f25',
        height: 30,
        width: 90,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '1rem',
    },
    '@media (max-width: 836px)': {
        boxContainer: {
            display: 'block',
        },
    },
    cellStatus:{
      "& .MuiBox-root":{
        justifyContent:'flex-start',
      }
    },
    rowParent:{
        "& .MuiTableCell-root":{
            fontWeight: "bold",
        }
    }
}));
