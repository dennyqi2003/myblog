[^Date]: 2026.12.18
[^Title]: Recurrent Neural Networks
[^Tag]: Informatics, Machine Learning, Deep Learning
[^Order]: 6

## Recurrent Neural Networks

### RNN Architecture

循环神经网络(recurrent neural network, RNN)是一种用来处理序列数据的架构。

以next symbol prediction为例，假设字母表里只有h、e、l、o四个字母，我们希望模型能通过预测next symbol来拼单词。比如，在读完“h”以后预测下一个字母是e，读完“he”以后预测下一个字母是l，读完“hel”以后预测下一个字母是l，读完“hell”以后预测下一个字母是o。在这个例子里，预测实际上是一个“四分类问题”。而注意到，在读完“hel”和“hell”时，模型最后读到的字母都是l，但我们希望模型给出不同的预测结果。可见，为了预测下一个字母，模型需要知道前面读到了哪些字母。一个很自然的想法是，每读完一个字母，就学习一组<u>关于目前为止读到的整个字符串的表征</u>。而读到一个新的字母时，就要在原有的表征的基础上，结合新读到的字母，重新计算这组表征。这样一来，无论已经读到了多少个字母，我们始终只需要维护固定数量的表征。

设词表为$\mathcal V$，其中$|\mathcal V|=K$，输入是一列符号$s_1,s_2,\cdots,s_T$，其中$s_t\in\mathcal V$。首先要为$\mathcal{V}$中每个符号选一个特定的$\mathbb{R}^{p}$中的向量表示，这样序列就可以表示为向量的序列$x_1,\cdots,x_T$。假设用$n$个实数来维护历史表征，那么令$h_t\in\mathbb{R}^n$，称为“隐状态(hidden state)”。其中$h_0=0$。引入待学习参数$W_h\in\mathbb{R}^{n\times n}$、$W_x\in\mathbb{R}^{n\times p}$和$b\in\mathbb{R}^n$，在读到第$t$个输入$x_t$时，做更新：

$$
h_t=g(W_hh_{t-1}+W_xx_t+b)
$$

其中$g$为激活函数，它为模型引入非线性，通常取$\tanh(x)=\dfrac{e^{x}-e^{-x}}{e^x+e^{-x}}$。$W_x$可以看作embedding。$W_h$是RNN中的一个关键设计，它可以看作对历史信息的一种控制与筛选机制。例如，当$W_h$取单位矩阵$I$时，历史信息$W_x x_1,W_x x_2,\cdots$只会做简单累加；当$W_h=0$时，模型会直接遗忘所有历史信息；当$W_h=0.9I$时，模型会以等比数列的方式对历史信息做权重衰减；等等。

为了做预测，再引入一个待学习参数$W_y\in\mathbb{R}^{K\times n}$用来做预测。在预测$s_t$的next symbol时，令$F_t=W_yh_t$，它是一个$K$维向量，把它看作一个打分表，做softmax预测概率：

$$
P(s_{t+1}\mid s_{1},\cdots,s_t)=\text{softmax}_{s_{t+1}}(F_t) =\frac{e^{F_{t}^{(s_{t+1})}}}{\sum\limits_{v\in\mathcal V} e^{F_{t}^{(v)}}}
$$

用一个训练好的RNN生成序列时，每次把新生成字符接到已经生成的字符序列上，这称为“自回归(autoregressive)”的预测方式。

可以看到，RNN的待学习参数规模与序列长度$T$无关。换言之，一套固定的权重理论上可以处理任意长度的序列。模型反复把同一套权重应用在新的$x_t$和新的隐状态$h_{t-1}$上，所以这个架构称为“循环(recurrent)”架构。

### Back-Propagation Through Time

继续以next symbol prediction为例。RNN的训练样本集对应一个（或多个）符号串$s_1,s_2,\cdots,s_T$。记$\theta=(W_h,W_x,b,W_y)$，那么似然函数为

$$
L(\theta)=\prod\limits_{t=1}^{T}P(s_t\mid s_1,\cdots,s_{t-1})
$$

> 对于$t=1$时，模型需要给出上下文为空时的预测。为了处理类似这样的边界条件，RNN一般会引入特殊字符`BOS`(beginning of sequence)和`EOS`(end of sequence)，给训练集里的每个序列的开头加上BOS，结尾加上EOS。

由最大似然估计，我们要找$L(\theta)$的最大值点。目标函数设为似然函数的负对数$J(\theta)=-\log L(\theta)$。

代入$P(s_{t+1}\mid s_1,\cdots,s_t)=\dfrac{e^{F_t^{(s_{t+1})}}}{\sum\limits_{v\in\mathcal V}e^{F_t^{(v)}}}$，计算可得
$$
\begin{aligned}
J(\theta)&=-\log L(\theta)\\
&=-\sum_{t=1}^{T-1}\log\frac{e^{F_t^{(s_{t+1})}}}{\sum\limits_{v\in\mathcal V}e^{F_t^{(v)}}}\\
&=\sum_{t=1}^{T-1}\left(\log\sum_{v\in\mathcal V}e^{F_t^{(v)}}-F_t^{(s_{t+1})}\right)
\end{aligned}
$$
令$\ell_t=\log\sum\limits_{v\in\mathcal V}e^{F_t^{(v)}}-F_t^{(s_{t+1})}$，则$J(\theta)=\sum\limits_{t=1}^{T-1}\ell_t$。根据梯度下降的迭代公式$\theta\leftarrow\theta-\eta\dfrac{\partial J}{\partial\theta}$，我们要计算梯度$\dfrac{\partial J}{\partial\theta}$。为此只需计算$\dfrac{\partial\ell_t}{\partial\theta}$。根据$\theta=(W_h,W_x,b,W_y)$，分四部分来计算。

首先计算$\dfrac{\partial\ell_t}{\partial W_y}$。记$W_y$的第$v$行为$(W_y^{(v)})^\top$。根据$F_t=W_yh_t$，有$F_t^{(v)}=(W_y^{(v)})^\top h_t$。由链式法则$\dfrac{\partial\ell_t}{\partial W_y^{(v)}}
=\dfrac{\partial\ell_t}{\partial F_t^{(v)}}\dfrac{\partial F_t^{(v)}}{\partial W_y^{(v)}}
=\dfrac{\partial\left(\log\sum\limits_{u\in\mathcal V}e^{F_t^{(u)}}-F_t^{(s_{t+1})}\right)}{\partial F_t^{(v)}}\cdot\frac{\partial\left((W_y^{(v)})^\top h_t\right)}{\partial W_y^{(v)}}
=\left(\dfrac{e^{F_t^{(v)}}}{\sum\limits_{u\in\mathcal V}e^{F_t^{(u)}}}-\mathbb 1[v=s_{t+1}]\right)h_t
=\left(\text{softmax}_v(F_t)-\mathbb 1[v=s_{t+1}]\right)h_t$。令$r_t\in\mathbb R^K$，满足$r_t^{(v)}=\text{softmax}_v(F_t)-\mathbb 1[v=s_{t+1}]$，得到$\dfrac{\partial\ell_t}{\partial W_y}=r_th_t^\top$。





由于$W_y$只通过各个时刻的$F_t$影响$J$，根据链式法则，先计算$\ell_t$对$F_t$的偏导。对于任意一个$v\in\mathcal V$，有
$$
\begin{aligned}
\frac{\partial\ell_t}{\partial F_{t,v}}
&=\frac{\partial}{\partial F_{t,v}}\left(\log\sum_{u\in\mathcal V}e^{F_{t,u}}-F_{t,s_{t+1}}\right)\\
&=\frac{e^{F_{t,v}}}{\sum\limits_{u\in\mathcal V}e^{F_{t,u}}}-\mathbb 1[v=s_{t+1}]\\
&=\text{softmax}_v(F_t)-\mathbb 1[v=s_{t+1}]
\end{aligned}
$$
可见，和逻辑回归一样，损失对打分的偏导就是“预测值减去真实值”。记$e_t=\dfrac{\partial\ell_t}{\partial F_t}\in\mathbb R^K$。由于$F_{t,v}=\sum\limits_{j=1}^n W_{y,vj}h_{t,j}$，根据链式法则，
$$
\begin{aligned}
\frac{\partial J}{\partial W_{y,vj}}
&=\sum_{t=1}^{T-1}\frac{\partial\ell_t}{\partial F_{t,v}}\frac{\partial F_{t,v}}{\partial W_{y,vj}}\\
&=\sum_{t=1}^{T-1}e_{t,v}h_{t,j}
\end{aligned}
$$
写成矩阵的形式就是
$$
\frac{\partial J}{\partial W_y}=\sum_{t=1}^{T-1}e_th_t^\top
$$
下面来计算$J$对$W_h,W_x,b$的偏导。令$z_t=W_hh_{t-1}+W_xx_t+b$，则$h_t=g(z_t)$。这里的求导比刚才稍微复杂一些。刚才的$F_t$只影响第$t$个时刻的损失$\ell_t$，而$z_t$除了通过$h_t$影响$\ell_t$之外，还会通过$h_t$影响$z_{t+1}$，进而影响$\ell_{t+1}$，以此类推。换言之，<u>第$t$个时刻的隐状态会影响从第$t$个时刻开始的所有损失</u>。

我们先来看最后两个时刻。记$\delta_t=\dfrac{\partial J}{\partial z_t}\in\mathbb R^n$。对于最后一个时刻$T-1$，由于$z_{T-1}$只影响$\ell_{T-1}$，根据链式法则，
$$
\begin{aligned}
\delta_{T-1,j}
&=\frac{\partial\ell_{T-1}}{\partial z_{T-1,j}}\\
&=\sum_{v\in\mathcal V}
\frac{\partial\ell_{T-1}}{\partial F_{T-1,v}}
\frac{\partial F_{T-1,v}}{\partial h_{T-1,j}}
\frac{\partial h_{T-1,j}}{\partial z_{T-1,j}}\\
&=\sum_{v\in\mathcal V}e_{T-1,v}W_{y,vj}g'(z_{T-1,j})\\
&=g'(z_{T-1,j})\sum_{v\in\mathcal V}W_{y,vj}e_{T-1,v}
\end{aligned}
$$
写成向量的形式就是
$$
\delta_{T-1}=g'(z_{T-1})\odot(W_y^\top e_{T-1})
$$
其中$\odot$表示两个向量逐元素相乘。

对于倒数第二个时刻$T-2$，$z_{T-2}$通过两条路径影响$J$。一条是$z_{T-2}\to h_{T-2}\to F_{T-2}\to\ell_{T-2}$，另一条是$z_{T-2}\to h_{T-2}\to z_{T-1}\to h_{T-1}\to F_{T-1}\to\ell_{T-1}$。根据链式法则，
$$
\begin{aligned}
\delta_{T-2,j}
&=\frac{\partial\ell_{T-2}}{\partial z_{T-2,j}}+\frac{\partial\ell_{T-1}}{\partial z_{T-2,j}}\\
&=g'(z_{T-2,j})\sum_{v\in\mathcal V}W_{y,vj}e_{T-2,v}\\
&\quad+\sum_{k=1}^n
\frac{\partial\ell_{T-1}}{\partial z_{T-1,k}}
\frac{\partial z_{T-1,k}}{\partial h_{T-2,j}}
\frac{\partial h_{T-2,j}}{\partial z_{T-2,j}}
\end{aligned}
$$
注意到，$\dfrac{\partial\ell_{T-1}}{\partial z_{T-1,k}}=\delta_{T-1,k}$是我们刚才已经算过的结果。而$z_{T-1,k}=\sum\limits_{j=1}^nW_{h,kj}h_{T-2,j}+\sum\limits_{j=1}^pW_{x,kj}x_{T-1,j}+b_k$，因此$\dfrac{\partial z_{T-1,k}}{\partial h_{T-2,j}}=W_{h,kj}$。代入上式，得到
$$
\delta_{T-2,j}=g'(z_{T-2,j})\left(\sum_{v\in\mathcal V}W_{y,vj}e_{T-2,v}+\sum_{k=1}^nW_{h,kj}\delta_{T-1,k}\right)
$$
写成向量的形式就是
$$
\delta_{T-2}=g'(z_{T-2})\odot(W_y^\top e_{T-2}+W_h^\top\delta_{T-1})
$$
把上面的计算推广到更早的各个时刻，会发现求导的链式法则给出了一个递推式：
$$
\boxed{\delta_t=g'(z_t)\odot(W_y^\top e_t+W_h^\top\delta_{t+1})}
$$
其中令$\delta_T=0$。这个递推式的含义很直观。$W_y^\top e_t$来自当前时刻的预测误差，而$W_h^\top\delta_{t+1}$来自未来所有时刻的预测误差。在计算第$t$个时刻的梯度时，我们可以直接复用第$t+1$个时刻计算出来的$\delta_{t+1}$，因为其中已经包含了第$t+1,t+2,\cdots,T-1$个时刻的损失对$z_{t+1}$的全部导数。

现在有了各个时刻的$\delta_t$，就可以计算$J$对$W_h,W_x,b$的偏导了。以$W_h$为例，注意到$W_h$在每一个时刻都参与了$z_t$的计算。我们可以暂时把不同时刻的$W_h$看作不同的参数$W_h^{[1]},\cdots,W_h^{[T-1]}$，那么
$$
\frac{\partial J}{\partial W_{h,jk}^{[t]}}
=\frac{\partial J}{\partial z_{t,j}}\frac{\partial z_{t,j}}{\partial W_{h,jk}^{[t]}}
=\delta_{t,j}h_{t-1,k}
$$
而实际上$W_h^{[1]}=\cdots=W_h^{[T-1]}=W_h$，根据链式法则，
$$
\frac{\partial J}{\partial W_{h,jk}}
=\sum_{t=1}^{T-1}\frac{\partial J}{\partial W_{h,jk}^{[t]}}
=\sum_{t=1}^{T-1}\delta_{t,j}h_{t-1,k}
$$
同理可以计算$J$对$W_x$和$b$的偏导。综上，我们应该用如下迭代式来做梯度下降：
$$
\begin{aligned}
W_y&\leftarrow W_y-\eta\sum_{t=1}^{T-1}e_th_t^\top\\
W_h&\leftarrow W_h-\eta\sum_{t=1}^{T-1}\delta_th_{t-1}^\top\\
W_x&\leftarrow W_x-\eta\sum_{t=1}^{T-1}\delta_tx_t^\top\\
b&\leftarrow b-\eta\sum_{t=1}^{T-1}\delta_t
\end{aligned}
$$
可见，RNN的反向传播与MLP的反向传播非常相似。在MLP里，我们从最后一层开始逐层往前计算梯度，而在RNN里，我们从最后一个时刻开始逐个时刻往前计算梯度。这就是“随时间反向传播(back-propagation through time, BPTT)”。

实际上，如果把RNN沿着时间展开，就会发现它可以看作一个很深的前馈神经网络。只不过每一层除了接受上一层的输出$h_{t-1}$以外，还会额外接受一个输入$x_t$，并且每一层都会独立做一次预测。更重要的是，所有层共用同一组参数，因此在更新参数时，要把所有层对这组参数的梯度贡献加起来。

## Reference

[1] Goodfellow, I., Bengio, Y., & Courville, A. (2016). Deep Learning. Chapter 10: Sequence Modeling: Recurrent and Recursive Nets
[2] Andrew Ng - Deep Learning Specialization, Course 5: Sequence Models
[3] Zhang, A., Lipton, Z. C., Li, M., & Smola, A. J. Dive into Deep Learning. Chapters: Recurrent Neural Networks; Modern Recurrent Neural Networks
[4] Stanford CS224n Lecture Notes - Language Models and Recurrent Neural Networks; Vanishing Gradients and Fancy RNNs
[5] Karpathy, A. (2015). The unreasonable effectiveness of recurrent neural networks. Blog post
[6] Karpathy, A., Johnson, J., & Fei-Fei, L. (2015). Visualizing and understanding recurrent networks. arXiv:1506.02078
[7] Linzen, T., Dupoux, E., & Goldberg, Y. (2016). Assessing the ability of LSTMs to learn syntax-sensitive dependencies. TACL
[8] Werbos, P. J. (1990). Backpropagation through time: What it does and how to do it. Proceedings of the IEEE
[9] Hochreiter, S. (1991). Untersuchungen zu dynamischen neuronalen Netzen. Diploma thesis, TU München
[10] Bengio, Y., Simard, P., & Frasconi, P. (1994). Learning long-term dependencies with gradient descent is difficult. IEEE Transactions on Neural Networks
[11] Pascanu, R., Mikolov, T., & Bengio, Y. (2013). On the difficulty of training recurrent neural networks. ICML
[12] Hochreiter, S., & Schmidhuber, J. (1997). Long short-term memory. Neural Computation
[13] Gers, F. A., Schmidhuber, J., & Cummins, F. (2000). Learning to forget: Continual prediction with LSTM. Neural Computation
[14] Jozefowicz, R., Zaremba, W., & Sutskever, I. (2015). An empirical exploration of recurrent network architectures. ICML
[15] Cho, K., van Merriënboer, B., Gulcehre, C., Bahdanau, D., Bougares, F., Schwenk, H., & Bengio, Y. (2014). Learning phrase representations using RNN encoder-decoder for statistical machine translation. EMNLP
[16] Chung, J., Gulcehre, C., Cho, K., & Bengio, Y. (2014). Empirical evaluation of gated recurrent neural networks on sequence modeling. arXiv:1412.3555
[17] Schuster, M., & Paliwal, K. K. (1997). Bidirectional recurrent neural networks. IEEE Transactions on Signal Processing
[18] Srivastava, R. K., Greff, K., & Schmidhuber, J. (2015). Highway networks; Training very deep networks. NeurIPS