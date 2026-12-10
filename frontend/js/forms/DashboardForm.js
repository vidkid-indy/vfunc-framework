// SPDX-License-Identifier: Apache-2.0
//
// The dashboard (VDashboardForm): clickable stat cards for what the role of the user may see (the
// server sends only that), a chart of the posts by kind and clickable newest notices, all in the
// grid of the "cards" place.

import { call } from '../api/client.js';
import { label } from '../i18n.js';
import { openDialog } from '../dialogs/openDialog.js';
import { PostViewBody } from '../dialogs/PostViewBody.js';

const KIND_NAMES = { NOTICE: 'code.board_type.notice', FREE: 'code.board_type.free', QNA: 'code.board_type.qna', FAQ: 'code.board_type.faq' };

/** Wraps a VStatCard in a native button so clicking a figure navigates to its screen (upstream UP-007). */
class LinkCard extends vf.VClass {
  makeControls() {
    this.card = new vf.VStatCard(this.props.cardProps);
    this.add(this.card, 'card');
  }

  delegates() {
    return { 'click go': 'onGo' };
  }

  onGo() {
    if (this.props.route) window.location.hash = '#' + this.props.route;
  }

  template() {
    return vf.html`<button type="button" class="sf-card-link" data-action="go" data-route="${this.props.route || ''}">${this.slot('card')}</button>`;
  }
}

export class DashboardForm extends vf.VDashboardForm {
  onInit() {
    return { title: vf.t('dashboard.title'), columns: 3 };
  }

  makeControls() {
    this.refreshButton = new vf.VButton({ label: vf.t('dashboard.refresh'), variant: 'ghost', size: 'sm' });
    this.refreshButton.on('click', () => this.refreshControls());
    this.chart = new vf.VChart({ type: 'bar', label: vf.t('dashboard.postsLabel'), height: 160, legend: false, data: { labels: [], series: [] } });
    this.recent = new vf.VListView({ label: vf.t('dashboard.recent'), items: [], selectable: 'single', emptyText: vf.t('common.none') });
    this.recent.on('select', (e) => this.openNotice(e.data.value));
    // The two panels live as long as the form; the stat cards are made again for each refresh.
    this.chartPanel = new vf.VFrame({ title: vf.t('dashboard.posts'), scroll: false });
    this.chartPanel.add(this.chart, 'body', { keep: true });
    this.recentPanel = new vf.VFrame({ title: vf.t('dashboard.recent'), scroll: false });
    this.recentPanel.add(this.recent, 'body', { keep: true });
    this.statCards = [];
  }

  getTitleLayout() {
    return this.refreshButton;
  }

  async openNotice(boardId) {
    if (!boardId) return;
    try {
      const post = await call('boards.get', { id: Number(boardId) });
      await openDialog(PostViewBody, { post: Object.assign({}, post, { can_write: false, can_answer: false }) }, { title: post.title, size: 'lg' });
    } finally {
      this.recent.setProps({ selected: null });
    }
  }

  async refreshControls() {
    const stats = await call('dashboard.stats');
    [this.chartPanel, this.recentPanel].forEach((panel) => this.remove(panel));
    this.statCards.forEach((card) => this.remove(card));
    this.statCards = [];
    const card = (cardProps, route) => this.statCards.push(this.add(new LinkCard({ cardProps, route }), 'cards'));
    card({ label: vf.t('dashboard.notices'), value: stats.noticeTotal != null ? stats.noticeTotal : stats.notices.length, description: stats.notices[0] ? stats.notices[0].title : '' }, '/notice');
    card({ label: vf.t('dashboard.myQna'), value: stats.myQna.total, description: vf.t('dashboard.myQnaValue', stats.myQna) }, '/qna?mine=1');
    if (stats.users) {
      card({ label: vf.t('dashboard.users'), value: stats.users.total }, '/user');
      card({ label: vf.t('dashboard.pending'), value: stats.users.pending }, '/user?status=PENDING');
      card({ label: vf.t('dashboard.qnaWaiting'), value: stats.qnaWaiting }, '/qna?answerStatus=WAITING');
    }
    if (stats.apis) {
      card({ label: vf.t('dashboard.apis'), value: stats.apis.total }, '/api');
      card({ label: vf.t('dashboard.apiReady'), value: stats.apis.ready }, '/api?devStatus=READY');
      card({ label: vf.t('dashboard.apiDoing'), value: stats.apis.doing }, '/api?devStatus=DOING');
      card({ label: vf.t('dashboard.apiDone'), value: stats.apis.done }, '/api?devStatus=DONE');
    }
    this.add(this.chartPanel, 'cards', { keep: true });
    this.add(this.recentPanel, 'cards', { keep: true });
    this.chart.setData({ labels: stats.posts.map((p) => label(KIND_NAMES[p.type] || p.type)), series: [{ name: vf.t('dashboard.posts'), data: stats.posts.map((p) => p.n) }] });
    this.recent.setItems(stats.notices.map((n) => ({ id: String(n.board_id), label: n.title + ' · ' + n.created_at.slice(0, 10) })));
  }
}
