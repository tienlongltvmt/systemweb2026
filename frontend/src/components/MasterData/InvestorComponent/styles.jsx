import { makeStyles } from "@material-ui/styles";
import { colors } from '@constants/colors';

export default makeStyles(theme => ({
    container: {
        flexWrap: 'wrap',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
    },
    rootTable: {
      '& .MuiTableContainer-root':{
        overflowY: 'unset !important',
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
      errorStatistic: {
        margin: 'auto',
        color: colors?.black,
        textAlign: 'left',
        display: 'flex',
      },
}))