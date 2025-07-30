import React, { useMemo, useState } from 'react';
import { Box, Checkbox, Typography } from '@material-ui/core';
import './styles.scss';
import IconEmojiRating from '@assets/IconEmojiRating';
import clsx from 'clsx';

const DiagramOrganization = (props) => {
    const { select_ids = [], handleChangeNewGroup, dataTree = [] , handleEditValue , position , type , expand = [],isDisable} = props;

    const handleShowMore = (key) => {
        const current = [...expand];
        if (expand.includes(key)) {
            const index = expand.findIndex((i) => i === key);
            current.splice(index, 1);
        } else {
            current.push(key);
        }
        handleEditValue('checked',current,position)
    };
    const handleSetValue = (key) => {
        const current = [...select_ids];
        if (select_ids.includes(key)) {
            const index = select_ids.findIndex((i) => i === key);
            current.splice(index, 1);
        } else {
            current.push(key);
        }
        if(position || position === 0){
            return handleEditValue('department_ids', current,position)
        }
        handleChangeNewGroup('department_ids', current);
    };
    const TreeView = (data, level = 0) => {
        return (
            <>
                {data.map((d, index) => {
                    const isNotLast = data?.length - 1 !== index ? true : false;
                    const isLoadMore = expand.includes(d?.id);
                    const isChecked = select_ids.includes(d?.id);
                    const isEnable = type ==='ranking' && !d?.enable ? true : false
                    return (
                        <li key={d?.id} className={clsx('', { ['format-li']: level > 0 && isNotLast, 'last-li': !isNotLast })} id={`tree-${d?.id}-${position}-${type}`}>
                            <div className="treeview__level" style={{ marginLeft: level === 2 ? level * 2.5 + 3 : level * 2.5 }}>
                                <div className="treeview_item">
                                    {isLoadMore ? (
                                          <img
                                          src={IconEmojiRating.VectorUp}
                                          alt=""
                                          onClick={() => handleShowMore(d?.id)}
                                          style={{ cursor: 'pointer' }}
                                        />
                                    ) : (
                                        <img
                                            src={IconEmojiRating.VectorDown}
                                            alt=""
                                            onClick={() => handleShowMore(d?.id)}
                                            style={{ cursor: 'pointer' }}
                                        />
                                    )}

                                    <Checkbox checked={isChecked} onClick={() => handleSetValue(d?.id)} disabled={isDisable || isEnable && !isDisable ? true : false}/>
                                    <Typography class="treeview_title">{d?.code && d?.name ? `[${d?.code}] - ${d?.name}` : d?.name}</Typography>
                                </div>
                            </div>

                            <ul>{isLoadMore && d.child_ids?.length > 0 && TreeView(d.child_ids, level + 1)}</ul>
                        </li>
                    );
                })}
            </>
        );
    };
    return (
        <>
            {dataTree?.length > 0 && (
                <Box style={{ width: '100%', height: '100%' }} className="tree-organization">
                    <div className="body-diagram">
                        <div className="treeview js-treeview">
                            <ul className="treeview__list">{TreeView(dataTree)}</ul>
                        </div>
                    </div>
                </Box>
            )}
        </>
    );
};

export default DiagramOrganization;
