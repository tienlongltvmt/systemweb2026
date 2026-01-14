import { colors } from '@constants/colors';
import { makeStyles } from '@material-ui/core/styles';
const styleBoxStatus = {
    borderRadius: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4px 8px',
    height: 25,
    minWidth: 149,
    fontSize: '14px',
    lineHeight: '16px',
    background: 'rgba(160, 160, 160, 0.16)',
};

export default makeStyles((theme) => ({
    footer: {
        zIndex: 100,
        position: 'fixed',
        width: '100%',
        bottom: 0,
        left: 0,
        padding: '18px 16px',
        paddingLeft: 312,
        height: 100,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0px -2px 16px rgba(141, 141, 147, 0.1)',
        background: '#ffffff',
    },
    groupButton: {
        width: '100%',
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 16,
        alignItems: 'center',
        paddingRight: '15px',
        '@media ( max-width: 1280px)': {
          justifyContent: 'unset'
        }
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
    },
    spacingButton: {
        paddingTop: 20,
        paddingBottom: 36,
        display: 'flex',
        justifyContent: 'flex-end',
    },
    divBtn: {
        display: 'flex',
        gap: 16,
        width: '100%',
        justifyContent: 'flex-end',
        '@media ( max-width: 1280px)': {
          justifyContent: 'unset'
        }
    },
    titleInfo: {
        fontWeight: 600,
        fontSize: 20,
        lineHeight: '140%',
        letterSpacing: 0,
        color: colors.systemBlack,
        marginBottom: 24,
        marginTop: 41
    },
    divInfo: {
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        padding: 16,
        borderRadius: 16,
        border: `1px solid ${colors.otherBorderC1}`,
    },
    titleAddNews: {
        fontWeight: 600,
        fontSize: 24,
        lineHeight: '120%',
        letterSpacing: 0,
        color: colors.systemBlack,
    },
    titleInfoNews: {
        fontWeight: 600,
        fontSize: 20,
        lineHeight: '140%',
        letterSpacing: 0,
        color: colors.systemBlack,
    },
    titleImg: {
        fontWeight: 600,
        fontSize: 20,
        lineHeight: '140%',
        letterSpacing: 0,
        color: colors.systemBlack,
        marginBottom: 20
    },
    buttonPreview: {
        fontWeight: 600,
        fontSize: 16,
        lineHeight: '150%',
        letterSpacing: 0,
        textAlign: 'right',
        width: 81,
        height: 24,
        color: '#005FAF',
        cursor:'pointer'
    },
    previewNews: {
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        margin: '0 10%',
        '@media ( max-width: 1280px)': {
          margin: '0'
        }
    },
    titlePreview: {
      fontWeight: 400,
      fontSize: 16,
      lineHeight: '150%',
      letterSpacing: 0,
      color: colors.systemBlack,
    },
    titleNamePreview: {
      fontWeight: 600,
      fontSize: 32,
      lineHeight: '140%',
      letterSpacing: 0,
      color: colors.systemBlack,
      wordWrap: 'break-word'
    },
    imgPreview: {
        width: '100%',
        height: 'auto',
        objectFit: 'cover',
        borderRadius: 16,
    },
    videoPreview: {
        position: 'relative',
        width: '100%',
        paddingTop: '56.25%',
        overflow: 'hidden',
        '& iframe': {
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: 0,
        }
    },
    contentPreview: {
        fontSize: 16,
        '& .__se__float-left': {
            float: 'left',
        },
        '& .__se__float-right': {
            float: 'right',
        },
        '& .__se__float-center': {
            display: 'block',
            margin: 'auto'
        },
        '& table': {
            borderCollapse: 'collapse',
            width: '100%',
            margin: '16px 0',
        },
        '& table td, & table th': {
            border: '1px solid #ddd',
            padding: '8px',
        },
        '& table th': {
            backgroundColor: '#f2f2f2',
            fontWeight: 'bold',
        },
    },
    contentContainer: {
      display: 'flex',
      gap: 24,
      marginBottom: 24,
      '@media ( max-width: 1280px)': {
        flexDirection: 'column',
      },
    },
    leftSection: {
      flex: '1 1 66.66%',
      display: 'flex',
      flexDirection: 'column',
      gap: 24,
      '@media ( max-width: 1280px)': {
        flex: '1 1 100%',
      },
    },
    rightSection: {
      flex: '1 1 33.33%',
      '@media ( max-width: 1280px)': {
        flex: '1 1 100%',
      },
    },
    commentSection: {
      width: '100%',
    },
    labelStatusDraft: {
      fontWeight: 400,
      fontSize: 14,
      lineHeight: '150%',
      letterSpacing: 0,
      color: colors.brandMainC600,
      backgroundColor: colors.brandMainC100,
      borderRadius: 8,
      width: 87,
      height: 33,
      textAlign: 'center',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    },
    labelStatusWaitApprove: {
      fontWeight: 400,
      fontSize: 14,
      lineHeight: '150%',
      letterSpacing: 0,
      color: colors.systemOrange,
      backgroundColor: colors.systemLightOrange,
      borderRadius: 8,
      width: 93,
      height: 33,
      textAlign: 'center',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    },
    labelStatusApproved: {
      fontWeight: 400,
      fontSize: 14,
      lineHeight: '150%',
      letterSpacing: 0,
      color: '#007E0F',
      backgroundColor: '#C5FFE2',
      borderRadius: 8,
      height: 33,
      textAlign: 'center',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '0 16px'
    },
    labelStatusRefuse: {
      fontWeight: 400,
      fontSize: 14,
      lineHeight: '150%',
      letterSpacing: 0,
      color: '#EE0000',
      backgroundColor: '#FFEDED',
      borderRadius: 8,
      height: 33,
      textAlign: 'center',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '0 16px'
    },
    titleImgContainer: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: 4
    },
    required: {
      color: colors.redC1,
    },
    videoPreviewContainer: {
      position: 'relative',
    },
    videoPreviewImg: {

    },
    playButton: {
      width: 80,
      height: 80,
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
    },
    disabledWhiteText: {
      '&:disabled': {
        color: '#fff !important',
      }
    }
}));
