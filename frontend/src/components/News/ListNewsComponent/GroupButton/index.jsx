import { Typography } from '@material-ui/core';
import React from 'react';
import clsx from 'clsx';
import Button from '@material-ui/core/Button';
import './styles.scss';

const GroupButton = (props) => {
    const { styleButton, title, onClick } = props;
    return (
        <div className='group-button'>
            <Button
                className={clsx(
                    'abc',
                    { ['group-button__create']: styleButton === 'create' },
                    { ['group-button__delete']: styleButton === 'delete' },
                    { ['group-button__public']: styleButton === 'public' },
                    { ['group-button__undisclosed']: styleButton === 'undisclosed' },
                    { ['group-button__exportexcel']: styleButton === 'export_excel' }
                )}
                type='button'
                onClick={onClick}
            >
                <Typography
                    className={clsx(
                        'abc',
                        { ['group-button__textcreate']: styleButton === 'create' },
                        { ['group-button__textdelete']: styleButton === 'delete' },
                        { ['group-button__textpublic']: styleButton === 'public' },
                        { ['group-button__textundisclosed']: styleButton === 'undisclosed' },
                        { ['group-button__textexportexcel']: styleButton === 'export_excel' }
                    )}
                >
                    {title}
                </Typography>
            </Button>
        </div>
    );
};

export default GroupButton;
