import { fade, makeStyles, Theme } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
const drawerWidth = 250;

const flexCenter = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
};
export default makeStyles((theme) => ({
    root: {
        // display: 'flex',
        maxWidth: 400,
        background: '#545355',
    },
    appBar: {
        backgroundColor: '#fff',
        maxHeight: 70,
        zIndex: theme.zIndex.drawer + 1,
        transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
        }),
        boxShadow: 'none',
    },
    toolbarContainer: {
        display: 'flex',
        justifyContent: 'space-between',
        boxShadow: 'none',
        boxShadow: '0 2px 2px -2px grey',
    },
    boxProfile: {
        display: 'flex',
        alignItems: 'center',
    },
    iconHeader: {
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 20,
    },
    textAccountIcon: {
        color: '#26200C',
        fontSize: '12px',
        fontWeight: '400',
        textAlign: 'right',
    },
    accountContainer: {
        width: 240,
        display: 'flex',
        justifyContent: 'center',
        flexDirection: 'column',
    },
    userInfoContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
        marginTop: 80,
        marginBottom: 20,
    },
    textInfo: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
    },
    textInfo1: {
        display: 'flex',
        marginTop: -20,
    },
    textInfo2: {
        display: 'flex',
        alignItems: 'baseline',
        marginTop: -20,
    },
    userInfo: {
        marginTop: 50,
        textAlign: 'left',
    },
    avatar: {
        width: 80,
        height: 80,
    },
    appBarShift: {
        width: `calc(100% - ${drawerWidth}px)`,
        background: 'white',
        boxShadow: 'none',
    },
    closeAppbar: {
        width: `calc(100% - 94px)`,
        background: 'white',
        boxShadow: 'none',
    },
    linkButton: {
        textDecoration: 'none',
        color: '#212121',
    },
    menuButton: {
        marginRight: 36,
        backgroundColor: 'none',
        '&:hover': {
            backgroundColor: 'initial',
        },
    },
    iconInHeader: {
        backgroundColor: 'none',
        '&:hover': {
            backgroundColor: 'initial',
        },
    },
    iconAccount: {
        marginRight: 10,
        borderRadius: '50%',
        backgroundColor: '#C4C4C4',
        width: 40,
        height: 40,
    },
    textAccountName: {
        fontWeight: 400,
    },
    iconNotificationStyles: {
        border: '1px solid #D8D8D8',
        '&:hover': {
            background: '#D8D8D8',
        },
    },
    hideImage: {
        height: 80,
        '&:hover': {
            backgroundColor: 'initial',
        },
    },
    hide: {
        display: 'none',
    },
    menuIcon: {
        color: 'black',
    },
    drawer: {
        width: drawerWidth,
        flexShrink: 0,
        whiteSpace: 'nowrap',
    },
    drawerOpen: {
        width: drawerWidth,
        backgroundColor: '#545355',
        borderRight: 'none',
        transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
        }),
    },
    drawerClose: {
        width: 94,
        backgroundColor: '#545355',
        transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
        }),
        overflowX: 'hidden',
        width: theme.spacing(7) + 1,
        [theme.breakpoints.up('sm')]: {
            width: theme.spacing(9) + 1,
        },
    },
    toolbar: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        maxHeight: 80,
        height: 80,
        padding: '0px 10px',
        position: 'relative',
        backgroundColor: '#545355',
        ...theme.mixins.toolbar,
    },
    ButtonHeader: {
        marginLeft: 16,
        '& :hover': {
            color: '#007FFF',
        },
        '& .MuiTypography-root': {
            fontSize: '14px !important',
        },
    },
    buttonText: {
        color: 'rgba(255, 255, 255, 0.5);',
        textDecoration: 'none',
        display: 'flex',
        justifyContent: 'center',
    },
    buttonTextLight: {
        color: 'white',
        textDecoration: 'none',
        fontWeight: 500,
        display: 'flex',
        justifyContent: 'center',
    },
    listItemStyles: {
        width: '90%',
        borderRadius: '10px',
        backgroundColor: 'transparent',
        height: 54,
    },
    '&:focus': {
        listItemStyles: {
            width: '90%',
            borderRadius: '10px',
            backgroundColor: 'yellow',
        },
    },
    listItemStyles2: {
        width: '100%',
        borderRadius: '10px',
        backgroundColor: 'transparent',
    },
    '&:focus': {
        listItemStyles2: {
            width: '100%',
            borderRadius: '10px',
            backgroundColor: 'yellow',
        },
    },
    inputFocused: {
        width: '90%',
        borderRadius: '4px',
        backgroundColor: 'yellow',
    },
    listCollapseChild: {
        width: '90%',
        backgroundColor: 'transparent',
        paddingLeft: '25px',
    },
    listItemChild: {
        color: 'rgba(255, 255, 255, 0.5);',
        textDecoration: 'none',
        display: 'flex',
        justifyContent: 'center',
        // borderLeft: '1px solid rgba(255,255, 255, 0.4)',
        // marginLeft: '10px',
    },
    verticalBorder: {
        top: '25%',
        left: '31px',
        height: '60%',
        position: 'absolute',
        borderLeft: '1px solid rgba(255,255, 255, 0.4)',
    },
    horizontalBorder: {
        width: '8%',
        position: 'absolute',
        borderTop: '1px solid rgba(255,255, 255, 0.4)',
        left: '10px',
        '&::after': {
            content: "''",
            position: 'absolute',
            width: '5px',
            height: '5px',
            background: 'rgba(255,255, 255, 0.4)',
            border: '1px solid rgba(255,255, 255, 0.4)',
            transform: 'rotate(45deg)',
            right: '-6px',
            top: '-3px',
        },
    },
    itemChildText: {
        marginLeft: 25,
    },

    containerSearch: {
        width: '90%',
        height: 36,
        borderWidth: 1,
        marginLeft: 15,
        borderBottom: '1px solid #8D9298',
        marginBottom: 20,
    },
    search: {
        display: 'flex',
        height: '36px !important',
        width: '100%',
        alignItems: 'center',
        fontSize: 14,
        fontWeight: '400',
        color: '#F4F4F4',
    },
    iconLeft: {
        width: 36,
        height: 36,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        '&:hover': {
            backgroundColor: '#F5F5F5',
        },
        marginLeft: 0,
    },
    searchIcon: {
        width: 16,
        height: 16,
    },
    activeText: {
        color: '#007FFF',
        fontWeight: 600,
        fontSize: 14,
        lineHeight: '20px',
        '& .MuiTypography-root': {
            fontSize: '14px !important',
        },
    },
    closeToolbar: {
        ...flexCenter,
    },
    closeImage: {
        marginLeft: 0,
        ...flexCenter,
    },
    listItemClose: {
        width: 54,
        height: 54,
        position: 'relative',
        zIndex: 1,
        ...flexCenter,
    },
    listItemCloseActive: {
        width: 54,
        height: 54,
        position: 'relative',
        '&::before': {
            height: 44,
            content: '""',
            display: 'block',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: ' translate(-50%, -50%)',
            width: '80%',
            background: 'rgba(242, 245, 247, 0.2)',
            borderRadius: 10,
            zIndex: 2,
            background: '#646466',
        },
    },
    logoItem: {
        zIndex: 10,
    },
    linkActive: {
        width: '100%',
        position: 'relative',
        '&::before': {
            height: 44,
            width: 4,
            content: '""',
            display: 'block',
            background: '#007FFF',
            borderRadius: '0 10px 10px 0',
            zIndex: 2,
            position: 'absolute',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            left: '2px',
        },
    },
    IconOpen: {
        position: 'absolute',
        color: 'white',
        right: '-5px',
        width: 24,
        transform: 'scale(1.5)',
    },
    searchBtn: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,

        width: '100%',
        maxWidth: 445,
        height: 44,
        fontFamily: 'Noto Sans,sans-serif;',
        '& .MuiOutlinedInput-root': {
            background: '#FFFFFF',
            border: '1px solid #F4F4F4',
            borderRadius: '50px',
            padding: '10px 11px 10px 16px',

            display: 'flex',
            justifyContent: 'center',
            height: 44,
            width: '100%',
            maxWidth: 445,
            gap: 10,
            fontFamily: 'Noto Sans,sans-serif;',
            fontWeight: 400,
            fontSize: 14,
            lineHeight: '16px',
            '& :-internal-autofill-selected': {
                backgroundColor: 'none !important',
            },
        },
    },
    headingSearch: {
        display: 'flex',
        alignItems: 'center',
        paddingRight: 24,
        flex: '1',
        gap: 16,
    },
    divImgActive: {
        position: 'relative',
        paddingRight: 24,
        '&::before': {
            height: 44,
            width: 44,
            content: '""',
            display: 'block',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: ' translate(-50%, -50%)',
            background: 'rgba(242, 245, 247, 0.2)',
            borderRadius: 10,
            zIndex: 2,
            background: '#646466',
        },
    },
    imgActive: {
        position: 'absolute',
        zIndex: 10,
        top: '50%',
        left: '50%',
        transform: ' translate(-50%, -50%)',
    },
    divArrowCollapse: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    },
    '@media (max-width:900px)': {
        appBarShift: {
            width: '100%',
        },
        drawerOpen: {
            display: 'none',
        },
        drawerClose: {
            display: 'none',
        },
        drawerVisible: {
            display: 'block',
            position: 'absolute',
        },
    },
    arrowBack: {
        padding: 0,
        marginLeft: 0,
    },
    boxIconHeader: {
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 20,
    },
    headerMobile: {
        visibility: 'hidden',
        opacity: 0,
        boxShadow:
            '0 0.46875rem 2.1875rem rgb(4 9 20 / 3%), 0 0.9375rem 1.40625rem rgb(4 9 20 / 3%), 0 0.25rem 0.53125rem rgb(4 9 20 / 5%), 0 0.125rem 0.1875rem rgb(4 9 20 / 3%)',
        position: 'absolute',
        width: '95%',
        top: 0,
        transition: 'all .2s',
        background: '#fff',
        borderRadius: 50,
        padding: 8,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
    },
    openHeaderMobile: {
        visibility: 'visible',
        opacity: 1,
        top: 80,
    },
    logoSystemZ: {
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%,-50%)',
    },

    infoDrawer: {
        display: 'flex',
        alignItems: 'center',
        border: '1px solid #d8d8d8',
        borderRadius: '50px',
        padding: '0 16px',
        gap: 8,
        height: 46,
        marginRight: 8,
    },
    textLink: {
        color: colors.pink,
        textDecoration: 'underline',
        fontWeight: 500,
        cursor: 'pointer',
        svg: {
            fill: '#ffc10c',
        },
    },
    phone: {
        fontWeight: 'bold',
        fontSize: 12,
        color: colors.pink,
    },
    mail: {
        display: 'flex',
        alignItems: 'center',
        fontSize: 12,
        gap: 4,
        '@global': {
            '.MuiSvgIcon-root': {
                fill: '#ffc10c',
                width: 16,
                height: 16,
            },
        },
    },
    img: {
        width: 12,
        height: 12,
    },
}));
