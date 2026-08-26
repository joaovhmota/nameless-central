"use client";

import { Button, Col, Collapse, Divider, Drawer, Flex, Form, Input, Listy, message, Progress, Row, Space, Table, TableColumnsType, Typography } from 'antd';
import useOllama from '@/app/hooks/useOllama';
import { ReactNode, startTransition, useEffect, useMemo, useState } from 'react';
import { IOllamaModel } from '@/app/types/Ollama.types';
import { CloudDownloadOutlined, CopyOutlined, DeleteOutlined, DownloadOutlined, OllamaFilled, SearchOutlined } from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { Item } = Form;

const DOWNLOAD_MESSAGE_KEY = "PENIS";

const OllamaSettingsPage = () => {
    const {
        models,
        fetchModels,
        deleteModel,
        isDeletingModel,
        downloadModel,
        isDownloadingModel,
        isFetchingModels,
        downloadProgress,
        downloadPercent,
        downloadSuccess
    } = useOllama();
    const [typedModel, setTypedModel] = useState<string>("");
    const [modelsOnDelete, setModelsOnDelete] = useState<Set<string>>(new Set<string>());

    const modelsTableColumns: TableColumnsType<IOllamaModel> = useMemo(() => {
        return [
            {
                key: "model",
                title: "Model",
                fixed: "start",
                dataIndex: "model",
            },
            {
                key: "modelName",
                title: "Name",
                dataIndex: "name",
            },
            {
                key: "modelModifiedAt",
                title: "Modified At",
                dataIndex: "modified_at",
                render: (value: string, _, __) => <Text>{new Date(value).toLocaleString()}</Text>
            },
            {
                title: "Actions",
                key: "actions",
                fixed: "end",
                dataIndex: "model",
                render: (value: string, _, __) => <Space>
                    <Button
                        icon={<CopyOutlined />}
                        type="dashed"
                        onClick={async () => {
                            await navigator.clipboard.writeText(value);
                            message.success(`Copied '${value}' to clipboard`);
                        }}
                    >
                        Copy model's name
                    </Button>
                    <Button
                        icon={<DeleteOutlined />}
                        danger
                        type='text'
                        onClick={() => {
                            setModelsOnDelete(current => {
                                const next = new Set(current);
                                next.add(value);
                                return next;
                            });
                            deleteModel({
                                modelName: value,
                                callback: () => {
                                    setModelsOnDelete(current => {
                                        const next = new Set(current);
                                        next.delete(value);
                                        return next;
                                    });
                                }
                            });
                        }}
                        loading={modelsOnDelete.has(value)}
                    >
                        Uninstall
                    </Button>
                </Space>
            }
        ];
    }, [models, modelsOnDelete]);
    const modelsTableDataSource = useMemo(() => models.map(x => ({ key: x.model, ...x })), [models]);

    useEffect(() => {
        fetchModels();
    }, []);

    return (
        <Flex vertical gap="small" className="h-full min-h-0">
            <Flex gap="small">
                <Input
                    prefix={<OllamaFilled />}
                    placeholder='Please, provide model name…'
                    value={typedModel}
                    onChange={(e) => setTypedModel(e.target.value)}
                    readOnly={isDownloadingModel}
                    allowClear
                />
                <Button
                    icon={<CloudDownloadOutlined />}
                    type='primary'
                    loading={isDownloadingModel}
                    onClick={() => {
                        downloadModel({
                            modelName: typedModel
                        });
                    }}
                >
                    Download
                </Button>
                <Button
                    icon={<SearchOutlined />}
                    type='dashed'
                    loading={isFetchingModels}
                    onClick={() => fetchModels()}
                >
                    Refresh
                </Button>
            </Flex>

            <Drawer open={isDownloadingModel}>
                <Flex gap="small">
                    <Text type='secondary'>
                        {downloadProgress?.status ?? "Starting Download…"}
                    </Text>

                    {downloadPercent && (<Progress className='flex-1' percent={downloadPercent ?? 0} />)}
                </Flex>
            </Drawer>

            <Divider />

            <Table
                className="flex-1 min-h-0"
                size='small'
                showHeader
                columns={modelsTableColumns}
                dataSource={modelsTableDataSource}
                loading={isFetchingModels}
                pagination={false}
            >
            </Table>
        </Flex >
    );
};

export default OllamaSettingsPage;