import { createTheme , responsiveFontSizes } from '@material-ui/core/styles';
import lightBlue from '@material-ui/core/colors/lightBlue';
import { colors } from '@constants/colors';
import * as fonts from '@assets/fonts';
// @ts-ignore
const Theme = createTheme ({
    palette: {
        primary: {
            main: colors.blue,
            light: colors.blueCheck,
            dark: colors.blueCheck,
            contrastText: colors.colorText,
        },
        secondary: {
            main: colors.blue,
            light: colors.blueCheck,
            dark: colors.blueCheck,
            contrastText: colors.white,
        },
        background: {
            default: colors.gray,
            paper: colors.white,
        },
        text: {
            primary: colors.colorText,
        },
    },
    shape: {
        borderRadius: 4,
    },
    typography: {
        fontFamily: [
          'Roboto'
        ].join(','),
        fontSize: 14,
        overflow: 'hidden',
        // fontStyle: 'normal',
        // font-weight: normal;
        // fontWeightRegular: 'lighter',
        button: {
            textTransform: 'none',
            fontSize: 14,
        },
        body1: {
            fontSize: 14,
        },
        h1: {
            fontSize: 22,
            fontWeight: 'bold',
            marginBottom: 4,
            color: colors.colorText,
        },
        h6: {
            fontSize: 14,
            fontWeight: 'bold',
            '&:hover': {
                color: colors.blue,
            },
        },
        subtitle1: {
            fontSize: 12,
            color: colors.colorPlaceHolder,
        },
        h5: {
            fontSize: 16,
            fontWeight: 600,
            color: colors.colorText,
        },
    },
    overrides: {
        MuiCssBaseline: {
            '@global': {
                '@font-face': [fonts.svnRoboto, fonts.svnRobotoBold, fonts.svnRobotoMedium],
                '*': {
                    // 'font-display': 'block',
                    'scrollbar-width': 'thin',
                },
                '*::-webkit-scrollbar': {
                    width: 12,
                    height: 12,
                },
                '*::-webkit-scrollbar-track': {
                    '-webkit-box-shadow': `inset 0 0 6px ${colors.colorPlaceHolder}`,
                    borderRadius: 8,
                },
                '*::-webkit-scrollbar-thumb': {
                    backgroundColor: '#D8D8D8',
                    borderRadius: 8,
                },
                '*::-ms-clear': {
                    display: 'none !important',
                },
                '*::-ms-reveal': {
                    display: 'none !important',
                },
            },
        },
        MuiTableSortLabel: {
            root: {
                fontSize: 14,
                fontWeight: 'bold',
                '&:hover': {
                    color: colors.blue,
                },
            },
        },
        MuiTable: {
            stickyHeader:{
            },
            root: {
                borderCollapse: 'separate',
                borderSpacing: '0 5px',
                marginTop: '-10px',
            }
        },
        MuiTableCell: {
            root: {
                fontSize: 14,
                padding: 5,
                height: 45,
                borderWidth:0,
                borderBottomWidth: 0,
                borderColor:colors?.white,
                borderStyle:'solid'
                // borderBottomWidth: 1,
                // borderTopWidth: 1,
                // borderColor: colors?.borderGray,
                // borderStyle: 'solid',
                // overflow: 'hidden',
                // textOverflow: 'ellipsis',
                // '&:first-child': {
                //     borderTopLeftRadius: '4px',
                //     borderBottomLeftRadius: '4px',
                //     borderLeftWidth:1,
                // },
                // '&:last-child': {
                //     borderTopRightRadius: '4px',
                //     borderBottomRightRadius: '4px',
                //     borderRightWidth:1,
                // },
            },
            head: {
                fontWeight: 'bold',
                height: 50,
                color: colors.colorText,
                // borderWidth:0,
                // '&:first-child': {
                //     borderLeftWidth:0,
                // },
                // '&:last-child': {
                //     borderRightWidth:0,
                // }, 
            },
            footer:{
            },
            stickyHeader: {
                backgroundColor: colors.blueOpacity,
            },
        },
        MuiTableRow: {
            head: {
                backgroundColor: colors.blueOpacity,
            },
            footer: {
                backgroundColor: colors.blueOpacity,
            },
        },
        MuiTooltip: {
            tooltip: {
                fontSize: 14,
                backgroundColor: colors.white,
                boxShadow: '0px 0px 8px rgba(0, 0, 0, 0.2)',
                color: colors.colorText,
                borderRadius: 10,
                minHeight: 40,
                alignItems: 'center',
                display: 'flex',
                maxWidth: 'inherit'
            },
            arrow: {
                color: colors.blueOpacity,
                '&::before': {
                    backgroundColor: colors.blueOpacity,
                    border: `1px solid ${colors.colorPlaceHolder}`,
                },
            },
        },
        MuiTypography: {
            h1: {
                fontSize: 24,
                '@media (min-width: 600px)': {
                    fontSize: 24,
                },
            },
        },
        MuiInputBase: {
            input: {
                '&::placeholder': {
                    fontStyle: 'italic',
                },
            },
        },
        MuiOutlinedInput: {
            inputMarginDense: {
                paddingTop: 8,
                paddingBottom: 8,
            },
        },
        MuiPaper: {
            rounded: {
                borderRadius: 0,
            },
        },
        MuiPopover: {
            paper: {
                borderTopLeftRadius: 4,
                borderBottomLeftRadius: 4,
                borderBottomRightRadius: 4,
                boxShadow: `0px 0px 25px ${colors.borderOpacity}`,
            },
        },
        MuiMenuItem: {
            root: {
                color: colors.colorText,
                '&:hover': {
                    backgroundColor: colors.backgroundBlue,
                    color: colors.colorText,
                },
            },
        },
        MuiListItem: {
            root: {
                '&$selected': {
                    backgroundColor: `${colors.backgroundBlue} !important`,
                    color: colors.colorText,
                },
            },
        },
        MuiFormHelperText: {
            root: {
                fontSize: 9,
            },
        },
        MuiDialog: {
            paper: {
                borderRadius: 12,
                overflow: 'hidden',
            },
        },
        MuiButtonBase: {
            root: {
                '& .MuiTouchRipple-root': {
                    display: 'none',
                },
            },
        },
        MuiSelect: {
            root: {
                '& .MuiSelect-select:focus': {
                    backgroundColor:'white'
                },
            }
        },
        MuiCollapse:{
            root :{
                '& .MuiCollapse-wrapper':{
                    width:'100%'
                }
            }
        }
    },
});
const ThemeRoute = responsiveFontSizes(Theme);
export default ThemeRoute;
  