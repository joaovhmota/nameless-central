"use client";

import React, { ReactNode, useMemo } from 'react';
import { Breadcrumb, Flex, Layout, Menu, MenuProps, Space, theme, Typography } from 'antd';
import { GithubOutlined, HomeOutlined, OllamaFilled, RobotOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { MenuItem } from '../types/MenuItem.type';

const { Text, Link } = Typography;
const { Header, Content, Sider, Footer } = Layout;

const SystemLayout = ({ children }: { children: ReactNode; }) => {
    const {
        token: { colorBgContainer, padding },
    } = theme.useToken();
    const router = useRouter();

    const siderItems = useMemo((): MenuItem[] => {
        return [
            {
                key: "home-page",
                label: "Home",
                icon: <HomeOutlined />,
                onClick: () => router.push('/')
            },
            {
                key: "artifitial-inteligence",
                label: "A.I.",
                icon: <RobotOutlined />,
                type: "submenu",
                children: [
                    {
                        key: "ollama-settings",
                        label: "Ollama Settings",
                        icon: <OllamaFilled />,
                        onClick: () => router.push('/ollama/settings')
                    }
                ]
            }
        ];
    }, [router]);

    return (
        <Layout className='h-full'>
            <Header>
                <Menu
                    theme='dark'
                    items={siderItems}
                    mode='horizontal'
                    selectable={false}
                />
            </Header>
            <Content style={{
                background: colorBgContainer,
                padding
            }}>
                {children}
            </Content>
        </Layout>
    );
};

export default SystemLayout;