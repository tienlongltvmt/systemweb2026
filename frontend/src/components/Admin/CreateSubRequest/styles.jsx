import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        padding: '0px 20px',
    },
    containerBox: {
        width: '100%',
        marginBottom:64,
    },
    rootHeader: {
        gap:8,
        width: '100%',
        display: 'flex',
        paddingBottom: 8,
        borderBottom: '1px solid #E6E8EC',
        flexDirection:'column',
        '& .MuiBox-root-198':{
            // width: '20%',
        },
        '& .MuiGrid-root':{
            padding:0,
            borderBottom:'unset',
            width: '190px'
        }
    },
    rootTitle:{
        display: 'flex',
        alignItems: 'center',
        justifyContent:'space-between',
    },
    heading: {
      fontWeight: 600,
      color: '#151515',
      fontSize: 24,
      lineHeight: '1.5',
    },
    boxFirst: {
      marginTop: '16px',
  },
    listBoxFirst: {
    },
    boxSecond: {
        marginTop: 32
    },
    boxMargin: {
        padding: 4
    },
    headerBox1: {
      display: 'flex',
      marginBottom: '24px'
  },
    fieldsetCustom: {
        border: '1px solid #CCCCCC',
        borderRadius: 20,
        height: 46,
        marginTop: -7
    },
    titleLegend: {
        fontSize: 10,
        fontWeight: 400,
        color: '#999999',

    },
    boxAttachment: {
        float: 'right',
        border: '1px solid #CCCCCC',
        borderRadius: 20,
        marginTop: -12,
        marginRight: -12,
        height: 40,
        width: 108,
        backgroundColor: '#FFF3CF'
    },
    titleChooseFile: {
        textAlign: 'center',
        padding: '10px 0px',
        fontWeight: 400,
        fontSize: 14
    },
    boxFile: {
        cursor: 'pointer',
        marginRight: 20
    },
    groupFile: {
        display: 'flex',
        marginBottom: 10
    },
    nameFile: {
        fontSize: 12,
        fontWeight: 500,
        color: '#75A7FB'
    },
    iconClose: {
        marginLeft: 20
    },
    // checkedCustom: {
    //     '& .MuiTypography-body1': {
    //         fontSize: 14,
    //         fontWeight: 400,
    //         color: '#000000',
    //     },
    // },
    contentInput: {
        width: '100%',
        marginTop: -10
    },
    boxPadding: {
        padding: '0px 10px'
    },
    fieldsetCustomDisable: {
        border: '1px solid #CCCCCC',
        borderRadius: 20,
        height: 46,
        marginTop: -7,
        backgroundColor:'#F5F5F5'
    },
    groupDelete: {
        float: 'right',
        display: 'flex',
        width: 42,
        height: 42,
        backgroundColor: '#F5F5F5',
        borderRadius: '0px 0px 4px 4px'
    },
    groupPlus:{
        float: 'left',
        display: 'flex',
        width: 42,
        height: 42,
        backgroundColor: '#F5F5F5',
        borderRadius: '0px 0px 4px 4px'
    },
    iconMinus:{
        textAlign:'center',
        padding: '10px 11px 21px 11px'
    },
    buttonLeft:{
        backgroundColor:'#999999',
        borderRadius: 5,
        width:165,
        cursor: 'pointer'
    },
    titleButton:{
        textAlign:'center',
        padding:'10px 0px',
        color:'#FFFFFF',
        fontWeight: 500,
        fontSize: 14
    },
    '@media (max-width: 1280px)': {
        containerBox: {
            width: '100%'
        }
    },
    '@media (max-width: 1115px)': {
        containerBox: {
            width: '100%'
        }
    },
    footer: {
        zIndex:100,
        position: 'fixed',
        width: '100%',
        bottom: 0,
        left: 0,
        padding: '18px 16px',
        paddingLeft: 288,
        height: 60,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0px -2px 16px rgba(141, 141, 147, 0.1)',
        background: '#ffffff',
        '& .MuiButton-root': {
            width: '124px !important',
            height: '36px !important',
        },
    },
    checkboxFooter: {
        display: 'flex',
        gap: 9,
    },
    groupButton: {
        display: 'flex',
        gap: 16,
        alignItems: 'center',
    },
    boxTextFiled: {
        '& .MuiTextField-root':{
            display: 'flex',
            alignItems: 'center',
            border: 'none',
            borderBottom: '1px solid gray',
            borderRadius: 0,
            background: '#F7F8FD',
            boxShadow: 'inset 0px -1px 0px rgb(0 0 0 / 25%)',
        }
    },
    filedAttributes:{
        display:'flex',
        width:'100%',
    },
    listInfomationAttributes:{
        display: 'flex',
        flexWrap: 'wrap',
      },
      divCheckbox:{
        display:'flex',
        alignItems:'center',
        flex:1,
        justifyContent:'flex-end',
        gap:8,
        color: '#000000',
        '& .MuiButtonBase-root ':{
            padding:0
        },
        '& .MuiIconButton-label':{
            '& input':{
                padding:0
            },
            '& svg':{
                width:20,
                height:20
            }
        }
    },
    boxMarginTemplate:{
        '& .MuiTextField-root':{
            display: 'flex',
            alignItems: 'center',
            borderRadius: 10,
            background: '#FFFFFF',
            border: '1px solid #D8D8D8',
            height:36,
            '& .MuiInputBase-root':{
                height:36,
            },
            '&::placeholder':{
                fontWeight: 400,
                fontSize: 14,
                lineHeight: '16px',
                color: '#646464',
            }
        }
    },
    '@media(max-width:500px)': {
        rootTitle: {
            flexDirection: 'column',
            alignItems: 'unset',
            justifyContent: 'unset',
            '& .MuiBox-root': {
                width: '100% !important',
                justifyContent: 'unset',
            },
            '& .MuiGrid-root':{
                justifyContent: 'start !important',
            }
        },
    },
    columnItemChild: {
      background: '#FFFFFF',
      padding: '12px',
      borderRadius: '16px',
    },
    columnItem: {
      background: '#F8F8F8',
      padding: '16px',
      marginBottom: '12px',
      marginTop: '12px',
      borderRadius: '16px',
      fontSize: 16,
      fontWeight: 600,
      lineHeight: '24px',
    },
    checkedCustom: {
      '& .MuiTypography-body1': {
          fontSize: 16,
          fontWeight: 600,
          lineHeight: '24px',
          color: '#151515',
      },
    },
    title: {
      lineHeight: '24px !important',
      fontSize: '20px !important',
      fontWeight: 600,
      color: 'rgb(21, 21, 21)',
      cursor: 'pointer',
  },
  title_1: {
      lineHeight: '150%',
      fontSize: '16px !important',
      fontWeight: 500,
      color: '#151515',
      marginTop: 21
      // cursor: 'pointer',
  },
  Button: {
    minWidth: 107,
    height: 40,
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    lineHeight: '150%',
    padding: '12px 20px 12px 12px',
    fontWeight: 400,
    letterSpacing: '0px',
    boxShadow: 'unset',
  },
  group: {
    gap: '12px',
    display: 'flex',
    marginTop: '10px',
  },
}));