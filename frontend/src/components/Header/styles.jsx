import { fade, makeStyles, Theme } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
const drawerWidth = 312;
const drawerWidthMobile = 250;

const flexCenter = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
};
export default makeStyles((theme) => ({
    root: {
      background: colors.brandMainC1000,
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
        background: colors.white,
        borderTopLeftRadius: 24,
        height: 80,
        padding: '0 60px',
    },
    boxProfile: {
        display: 'flex',
        alignItems: 'center',
        gap: 12,
    },
    iconHeader: {
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 30,
    },
    boxProfileHeader: {
      display: 'flex',
      gap: 20,
      alignItems: 'start',
    },
    textAccountIcon: {
        color: colors.brandMainC400,
        fontSize: 14,
        fontWeight: 400,
        lineHeight: '120%',
        opacity: 0.4,
        maxWidth: '215px',
        display: '-webkit-box',
        '-webkit-line-clamp': 1,
        '-webkit-box-orient': 'vertical',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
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
        background: colors.brandMainC1000,
        boxShadow: 'none',
        height: 80,
    },
    closeAppbar: {
        width: 'calc(100% - 103px) !important',
        background: colors.brandMainC1000,
        boxShadow: 'none',
        '@media (max-width: 1025px)': {
          width: 'calc(100% - 72px) !important',
        }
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
        fontWeight: 500,
        fontSize: 16,
        lineHeight: '150%',
        color: colors.systemBlack,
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
        backgroundColor: colors.brandMainC1000,
        borderRight: 'none',
        transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
        }),
        '& .MuiPaper-root': {
          borderRight: 'none',
        }
    },
    drawerClose: {
        backgroundColor: colors.brandMainC1000,
        transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
        }),
        width: 103,
        '& .MuiPaper-root': {
          borderRight: 'none',
        },
        '@media (max-width: 1025px)': {
          width: 72,
        }
    },
    toolbar: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
        ...theme.mixins.toolbar,
        paddingTop: 28,
        paddingLeft: 28,
        paddingBottom: 28,
        '@media (max-width: 1025px)': {
          paddingTop: 20,
          paddingLeft: 20,
          paddingBottom: 20,
        }
    },
    titleListMenu: {
      color: colors.white,
      fontSize: 18,
      fontWeight: 600,
      lineHeight: '140%',
      marginLeft: 28,
      marginBottom: 13
    },
    titleListMenuApp: {
      color: colors.white,
      fontSize: 18,
      fontWeight: 600,
      lineHeight: '140%',
      marginLeft: 28,
      marginBottom: 13,
    //   marginTop: 60
    },
    menuLeftMain: {
        marginBottom: 10,
      '& >div:last-child .MuiListItem-root': {
        borderBottom: 'none !important',
    },
    },
    ButtonHeader: {
        marginLeft: 16,
        color: colors.brandC1,
        '& :hover': {
            color: colors.white,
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
        height: 56,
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
        backgroundColor: 'transparent',
        height: 54,
        borderBottom: '1px dashed transparent',
        borderImage: `repeating-linear-gradient(
          to right,
          ${colors.brandMainC800} 0,
          ${colors.brandMainC800} 8px,
          transparent 8px,
          transparent 16px
        ) 1`,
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
            content: '\'\'',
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
        color: colors.white,
        fontWeight: 500,
        fontSize: 16,
        lineHeight: '150%',
        '& .MuiTypography-root': {
            fontSize: '14px !important',
        },
    },
    closeToolbar: {
        
    },
    closeImage: {
        marginLeft: 0,
        ...flexCenter,
        padding: 0,
    },
    listItemClose: {
        width: 34,
        height: 56,
        position: 'relative',
        zIndex: 1,
        ...flexCenter,
    },
    listItemCloseActive: {
        width: 34,
        height: 56,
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
            borderRadius: 10,
            zIndex: 2,
        },
    },
    logoItem: {
        zIndex: 10,
        width: 24,
        height: 24,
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
        marginRight: '-10px !important',
        width: 288.4,
        maxWidth: 288.4,
        height: 44,
        '& .MuiOutlinedInput-root': {
            background: colors.white,
            border: `1px solid ${colors.brandMainC200}`,
            borderRadius: '9999px',
            padding: '10px 11px 10px 16px',
            display: 'flex',
            justifyContent: 'center',
            height: 44,
            width: 288.4,
            maxWidth: 288.4,
            gap: 10,
            fontWeight: 400,
            fontSize: 14,
            lineHeight: '16px',
            '& :-internal-autofill-selected': {
                backgroundColor: 'none !important',
            },
        },
        '& fieldset': {
          border: 'none !important',
          boxShadow: 'none !important',
        },
        '& .Mui-focused fieldset': {
          borderColor: `${colors.brandMainC200} !important`,
        },
        '& input': {
          fontSize: 14,
          lineHeight: '150%',
          fontWeight: 400,
          color: '#151515',
          opacity: 1,
        },
        '& input::placeholder': {
          fontStyle: 'normal',
          color: colors.brandMainC600,
          opacity: 1,
        },
        
    },
    searchBtnError: {
        '& .MuiOutlinedInput-root': {
            border: `1px solid #F64E60 !important`,
            '&:hover': {
                border: `1px solid #F64E60 !important`,
            },
            '&.Mui-focused': {
                border: `1px solid #F64E60 !important`,
            },
        },
        '& fieldset': {
            border: '1px solid #F64E60 !important',
        },
        '& .Mui-focused fieldset': {
            border: '1px solid #F64E60 !important',
        },
    },
    boxHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: 48,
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
            height: 32,
            width: 32,
            content: '""',
            display: 'block',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: ' translate(-50%, -50%)',
            borderRadius: 100,
            zIndex: 2,
            background: colors.white,
            opacity: 0.6
        },
    },
    imgActive: {
        position: 'absolute',
        zIndex: 10,
        top: '50%',
        left: '50%',
        transform: ' translate(-50%, -50%)',
        paddingLeft: 0
    },
    divArrowCollapse: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    },
    '@media (max-width:900px)': {
        toolbarContainer: {
          paddingLeft: '24px !important',
          paddingRight: '24px !important',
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
    drawerMenuLeft : {
      display: 'flex',
      flexDirection: 'column',
      '@global': {
        '.MuiPaper-root': {
          justifyContent: 'space-between',
        },
      },
      '& .MuiDrawer-paper': {
        overflowY: 'auto',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
        '&::-webkit-scrollbar': {
          width: 0,
        },
      }
    },
    downloadAppButton: {
        padding: '28px',
        display: 'flex',
        justifyContent: 'center',
    },
    downloadButton: {
        background: colors.brandSecondC1000,
        border: 'none',
        width: 256,
        height: 44,
        borderRadius: 9999,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    downloadButtonClose: {
      background: colors.brandSecondC1000,
      border: 'none',
      height: 44,
      borderRadius: 9999,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      width: 44
    },
    buttonContent: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    arrowIcon: {
        flexShrink: 0,
    },
    downloadButtonText: {
        color: 'white',
        fontSize: '16px',
        fontWeight: '500',
        whiteSpace: 'nowrap',
        lineHeight: '150%',
    },
    '@media (max-width: 1400px)': {
      boxHeader: {
        gap: 8
      },
      searchBtn: {
        width: 160,
        maxWidth: 160,
        '& .MuiOutlinedInput-root': {
          width: 160,
          maxWidth: 160,
        }
      },
      boxProfileHeader: {
        gap: 0,
      },
    },
    '@media (max-width: 1200px)': {
      toolbarContainer: {
        paddingLeft: '0',
        paddingRight: '12px',
      },
    },
    '@media (max-width: 1024px)': {
      drawerOpen: {
        width: drawerWidthMobile,
      },
      drawer: {
        width: drawerWidthMobile,
      },
      appBarShift: {
        width: `calc(100% - ${drawerWidthMobile}px)`,
      },
    },
    '@media (max-width: 768px)': {
      drawerOpen: {
        width: '80.46%',
      },
      drawer: {
        width: '80.46%',
      },
      appBarShift: {
        width: 'calc(100% - 80.46%)',
      },
      openAppbar: {
        width: '100vw'
      }
    }
}));
