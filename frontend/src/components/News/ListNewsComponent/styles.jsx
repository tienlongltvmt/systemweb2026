import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    container: {
        
    },
    headerContainer: {
        display: 'flex',
        flexDirection:'column',
        width: '100%',
        borderWidth:0,
        paddingTop:40,
        '@media (max-width: 1025px)': {
            paddingTop: 0
        }
    },
    headerFilter: {
        width: '3%',
        backgroundColor: colors?.lightGray,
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
        flexDirection:'column',
        backgroundColor: colors?.smokeWhite,
        marginLeft:10,
        paddingLeft: 10, paddingRight: 22,
        paddingTop:20,paddingBottom:20
    },
    headerSelect: {
        width: '100%',flexWrap: 'wrap',
        display: 'flex', flexDirection: 'row',
        alignItems:'flex-end',
        justifyContent: 'space-between',
        gap: 16,
    },
    headerSearchTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: colors?.systemBlack,
        lineHeight: '140%',
        marginBottom: 12
    },
    headerLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: colors?.systemBlack,
        lineHeight: '150%',
        marginBottom: 12
    },
    staffInfo: {
        display: 'flex',alignItems:'center',justifyContent:'space-between',
        width: '100%', height: 60, backgroundColor: colors?.smokeWhite,
        paddingLeft:15,paddingRight:20, marginBottom:10
    },
    contentDialog: {
        display:'flex',flexDirection:'column',
        justifyContent: 'center', alignItems: 'center',
        paddingBottom:50,
    },
    checkCircleIcon: {
        width:30,height:30
    },
    txtNameStaff: {
        fontSize:16,fontWeight:'500'
    },
    txtDepartmentName: {
        fontSize: 14, fontWeight: '400',
        color: colors?.darkGray
    },
    formInfoStaff: {
        paddingLeft: 14,
    },
    boxRatingStar: {
        width:'50%',height:121, backgroundColor:colors?.borderGray 
    },
    imgAvatar:{
        width:40,height:40,
        borderRadius:'50%'
    },
    BoxSearchInput: {
        '& .MuiGrid-root': {
          height: 32,
        },
        '& .MuiFormControl-root': {
          height: 32,
        },
        '& .MuiInputBase-root': {
          height: '32px !important',
        },
      },
    boxSearchButton:{
      marginTop: 4,
      display: 'flex',
      gap: 16,
        '& .MuiButtonBase-root':{
          height:'32px !important',
          marginBottom:10,
        }
    },
    formImport: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 50,
        width: 600,
        minHeight: 80,
    },
    fileSelect: {
        width: 500,
        marginTop: 20,
        textAlign: 'center',
    },
    cancel: {
        marginTop: 30,
        height: 40,
        backgroundColor: '#ffffff',
        color: '#949494',
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#949494',
        borderStyle: 'solid',
        '&:hover': {
          backgroundColor: '#ffffff',
          color: '#222',
        },
        marginRight: 14,
        width: 162,
        cursor: 'pointer',
    },
    submitActionBottom: {
        marginTop: 30,
        height: 40,
        backgroundColor: '#007FFF',
        color: 'white',
        '&:hover': {
          backgroundColor: '#007FFF',
        },
        borderRadius: 5,
        width: 162,
        cursor: 'pointer',
    },
    errorStatistic: {
        margin: 'auto',
        color: colors?.black,
        textAlign: 'left',
        display: 'flex',
    },
    errorDetail: {
        backgroundColor: '#dedad9',
        borderRadius: '0.25rem',
        paddingTop: 10,
        paddingBottom: 10,
        paddingLeft: 15,
    },
    errorLine: {
        margin: 'auto',
        color: colors?.red,
        textAlign: 'left',
    },
    submitDownloadErrorBottom: {
        marginTop: 30,
        height: 40,
        backgroundColor: '#007FFF',
        color: 'white',
        '&:hover': {
          backgroundColor: '#007FFF',
        },
        borderRadius: 5,
        width: 162,
        cursor: 'pointer',
    },
    stylePlaceHoler: {
        color: '#C0C0C0 !important', fontStyle: 'italic'
    },
    boxFilter: {
      display: 'flex',
      alignItems: 'center',
      gap: 8
    },
    boxFilterSearch: {
      display: 'flex',
      alignItems: 'flex-end',
      gap: 16,
      position: 'relative',
      width: '165px'
    },
    boxFilterSearchNumber: {
      position: 'absolute',
      top: 0,
      left: 28,
      backgroundColor: colors.redC1,
      color: colors.white,
      width: 20,
      height: 20,
      borderRadius: '50%',
      textAlign: 'center',
    },
    textFilter: {
      fontSize: 14,
      fontWeight: 500,
      color: colors.brandSecondC1000,
      lineHeight: '150%',
    },
    containerButton: {
      display: 'flex',
      gap: 8,
      alignItems: 'center'
    },
    textButton: {
      fontWeight: 600
    },
    textTitle: {
      marginRight: '24px', fontSize: 20, fontWeight: 600, color: colors.systemBlack, lineHeight: '140%'
    },
    boxButtonFilter: {
      display: 'flex',
      justifyContent: 'center',
      gap: 16,
      marginTop: 12
    },
    popoverContainer : {
      '@media (max-width: 1025px)': {
        display: 'grid !important',
        gridTemplateColumns: 'repeat(2, 1fr) !important',
        gap: '10px',
      }
    },
    '@media (max-width: 1265px)': {
      actionContainer: {
        flexWrap: 'wrap',
        gap: 16
      }
    },
    '@media (min-width: 1025px) and (max-width: 1215px)': {
      headerSelect: {
        flexDirection: 'column',
      },
      headerSelectContent: {
        width: '100% !important'
      }
    }
}));