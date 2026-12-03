import { useState } from 'react';
import { Button } from './components/Button/Button';
import { Card } from './components/Card/Card';
import { SectionTitle } from './components/SectionTitle/SectionTitle';
import { SiteFooter } from './components/SiteFooter/SiteFooter';
import { SiteHeader } from './components/SiteHeader/SiteHeader';
import { Tag } from './components/Tag/Tag';

const ROOMS = [
  { id: 'room-a', name: '路演厅 A', area: '420 平方米', capacity: '120 人', tag: '可预约' },
  { id: 'room-b', name: '洽谈区 B', area: '86 平方米', capacity: '16 人', tag: '会员专享' },
  { id: 'room-c', name: '发布厅 C', area: '260 平方米', capacity: '80 人', tag: '档期紧张' },
];

export function App() {
  const [selected, setSelected] = useState<string>('room-a');

  return (
    <div className="ch-demo">
      <SiteHeader currentId="space" />
      <main id="main-content" className="ch-demo__main">
        <section className="ch-demo__section">
          <SectionTitle
            level={1}
            eyebrow="产业资源连接平台"
            title="把会员空间变成资源连接的节点"
            description="场地、活动、产业方向与会员服务在同一套公共组件里呈现，页头、页脚与基础控件共用 12 个设计令牌。"
            action={<Button>申请入会</Button>}
          />
          <div className="ch-demo__row" data-testid="token-probe">
            <Button>申请入会</Button>
            <Button variant="secondary">参观预约</Button>
            <Button variant="ghost">了解更多</Button>
            <Button loading>提交中</Button>
            <Button disabled>暂不可用</Button>
            <Button size="lg">预约参观</Button>
          </div>
        </section>

        <section className="ch-demo__section">
          <SectionTitle
            level={2}
            eyebrow="空间"
            title="可预约的空间与服务"
            description="每个空间卡片都只引用令牌，主题色变化时描边与强调色一起跟随。"
            action={<Button variant="ghost">全部空间</Button>}
          />
          <div className="ch-demo__grid">
            {ROOMS.map((room) => (
              <Card
                key={room.id}
                interactive
                media={<div className="ch-demo__media" aria-hidden="true" />}
                footer={
                  <>
                    <Tag tone={selected === room.id ? 'accent' : 'neutral'}>{room.tag}</Tag>
                    <Button
                      variant="secondary"
                      onClick={() => setSelected(room.id)}
                      aria-pressed={selected === room.id}
                    >
                      {selected === room.id ? '已选' : '选择' }
                    </Button>
                  </>
                }
              >
                <h3 className="ch-demo__card-title">{room.name}</h3>
                <p className="ch-demo__card-text">
                  {room.area} · 可容纳 {room.capacity}
                </p>
              </Card>
            ))}
          </div>
        </section>

        <section className="ch-demo__section">
          <SectionTitle level={3} title="产业方向" description="标签用于表达分类与状态，可关闭标签带独立无障碍名称。" />
          <div className="ch-demo__row">
            <Tag>默认</Tag>
            <Tag tone="accent">主色</Tag>
            <Tag tone="outline">描边</Tag>
            <Tag size="sm">小号</Tag>
            <Tag tone="accent" onDismiss={() => setSelected('room-a')}>可关闭</Tag>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
